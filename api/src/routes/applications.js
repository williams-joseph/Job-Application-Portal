import express from 'express';
import multer from 'multer';
import path from 'path';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { logAction } from './auth.js';
import { sendConfirmationEmail, sendAdminNotification } from '../utils/mailer.js';
import fs from 'fs';

function getAdmin(req) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return null;
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch { return null; }
}

const router = express.Router();

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    let allowed = [];
    if (file.fieldname === 'nationalityProofFile') {
      allowed = ['.pdf', '.jpg', '.jpeg', '.png'];
    } else {
      allowed = ['.pdf', '.doc', '.docx'];
    }
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      const fieldDisplay = file.fieldname === 'nationalityProofFile' 
        ? 'Proof of Nationality (PDF, JPG, PNG)' 
        : 'CV or Cover Letter (PDF, DOC, DOCX)';
      cb(new Error(`Only ${fieldDisplay} are allowed`));
    }
  }
});

const uploadFiles = upload.fields([
  { name: 'cvFile', maxCount: 1 },
  { name: 'coverLetterFile', maxCount: 1 },
  { name: 'appLetterFile', maxCount: 1 },
  { name: 'nationalityProofFile', maxCount: 1 }
]);


// GET all applications (admin) — with optional position filter
router.get('/', async (req, res) => {
  const { positionId, status = 'active' } = req.query;
  try {
    let query = `
      SELECT
        a.id, a.submitted_at,
        a.position_ids, a.ecowas_type, a.ecowas_institution,
        a.first_name, a.second_name, a.family_name,
        a.gender, a.dob, a.marital_status, a.nationality,
        a.email, a.mobile, a.city, a.country_of_residence,
        a.experience, a.education, a.qualifications, a.status
      FROM applications a
      WHERE a.status = $1
    `;
    const params = [status];

    if (positionId) {
      query += ` AND $2 = ANY(a.position_ids)`;
      params.push(positionId);
    }

    query += ` ORDER BY a.submitted_at DESC`;

    const { rows } = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// GET single application (full detail)
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT a.*,
        (SELECT json_agg(f) FROM application_files f WHERE f.application_id = a.id) as files
       FROM applications a
       WHERE a.id = $1`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Application not found' });

    // Rename referees → references for frontend
    const app = rows[0];
    app.references = app.referees;
    delete app.referees;

    // Log view action
    const admin = getAdmin(req);
    if (admin) {
      await logAction({
        adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
        action: 'APPLICATION_VIEWED',
        details: `Viewed application for: ${app.first_name} ${app.family_name}`,
        req,
      });
    }

    res.json(app);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

// POST submit new application
router.post('/', uploadFiles, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const body = JSON.parse(req.body.data || '{}');
    const {
      positions, ecowasType, ecowasInstitution,
      firstName, secondName, familyName,
      gender, dob, maritalStatus, nationality,
      address, city, countryOfResidence, email, mobile,
      languages, education, qualifications, experience,
      references: refs, coveringLetter, coverLetter
    } = body;

    // Check duplicate — same email + same position
    if (positions && positions.length > 0) {
      for (const pos of positions) {
        const dup = await client.query(
          `SELECT id FROM applications WHERE email = $1 AND $2 = ANY(position_ids)`,
          [email, pos.id]
        );
        if (dup.rows.length > 0) {
          await client.query('ROLLBACK');
          return res.status(409).json({
            error: `You have already applied for "${pos.title}" with this email address.`
          });
        }
      }
    }
    const positionIds = positions?.map(p => p.id) || [];

    // Insert application
    const { rows } = await client.query(
      `INSERT INTO applications (
        position_ids,
        ecowas_type, ecowas_institution,
        first_name, second_name, family_name,
        gender, dob, marital_status, nationality,
        address, city, country_of_residence, email, mobile,
        languages, education, qualifications, experience, referees,
        covering_letter
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
      ) RETURNING id`,
      [
        positionIds,
        ecowasType, ecowasInstitution || null,
        firstName, secondName || null, familyName,
        gender, dob || null, maritalStatus || null, nationality,
        address, city, countryOfResidence, email, mobile,
        JSON.stringify(languages || []),
        JSON.stringify(education || []),
        JSON.stringify(qualifications || []),
        JSON.stringify(experience || []),
        JSON.stringify(refs || []),
        coveringLetter || coverLetter || null
      ]
    );

    const appId = rows[0].id;

    // Save file records
    if (req.files?.cvFile?.[0]) {
      const f = req.files.cvFile[0];
      await client.query(
        `INSERT INTO application_files (application_id, file_type, file_name, file_path, file_size)
         VALUES ($1, 'cv', $2, $3, $4)`,
        [appId, f.originalname, f.path, f.size]
      );
    }

    const coverLetterFileObj = req.files?.coverLetterFile?.[0] || req.files?.appLetterFile?.[0];
    if (coverLetterFileObj) {
      await client.query(
        `INSERT INTO application_files (application_id, file_type, file_name, file_path, file_size)
         VALUES ($1, 'cover_letter', $2, $3, $4)`,
        [appId, coverLetterFileObj.originalname, coverLetterFileObj.path, coverLetterFileObj.size]
      );
    }

    if (req.files?.nationalityProofFile?.[0]) {
      const f = req.files.nationalityProofFile[0];
      await client.query(
        `INSERT INTO application_files (application_id, file_type, file_name, file_path, file_size)
         VALUES ($1, 'nationality_proof', $2, $3, $4)`,
        [appId, f.originalname, f.path, f.size]
      );
    }

    await client.query('COMMIT');

    // Send emails asynchronously (unblocking response)
    const emailData = {
      firstName, familyName, email, 
      id: appId,
      positions
    };
    sendConfirmationEmail(emailData).catch(console.error);
    sendAdminNotification(emailData).catch(console.error);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully'
    });

  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Failed to submit application' });
  } finally {
    client.release();
  }
});

// POST archive/clear all active applications (admin only)
router.post('/clear-active', async (req, res) => {
  const admin = getAdmin(req);
  if (!admin) return res.status(403).json({ error: 'Unauthorized' });

  try {
    const { rows } = await pool.query(
      `UPDATE applications SET status = 'archived' WHERE status = 'active' RETURNING id`
    );

    await logAction({
      adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
      action: 'APPLICATIONS_CLEARED',
      details: `Archived ${rows.length} applications from active view.`,
      req,
    });

    res.json({ success: true, count: rows.length });
  } catch (err) {
    console.error("Archive Error:", err);
    res.status(500).json({ error: 'Failed to clear applications', details: err.message });
  }
});

// DELETE all archived applications permanently (admin only)
router.delete('/archive', async (req, res) => {
  const admin = getAdmin(req);
  if (!admin) return res.status(401).json({ error: 'Unauthorized' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // 1. Get ids of archived applications
    const { rows: archived } = await client.query(`SELECT id FROM applications WHERE status = 'archived'`);
    const ids = archived.map(r => r.id);

    if (ids.length === 0) {
      await client.query('COMMIT');
      return res.json({ success: true, count: 0, message: 'Archive already empty' });
    }

    // 2. Fetch file paths for disk cleanup
    const { rows: files } = await client.query(`SELECT file_path FROM application_files WHERE application_id = ANY($1)`, [ids]);
    
    // 3. Delete related records (applications + files)
    // Thanks to ON DELETE CASCADE on application_files, we only need to delete applications
    // but we'll be explicit for safety
    await client.query(`DELETE FROM application_files WHERE application_id = ANY($1)`, [ids]);
    await client.query(`DELETE FROM applications WHERE id = ANY($1)`, [ids]);

    // 4. Audit Log
    await logAction({
      adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
      action: 'ARCHIVE_PURGED',
      details: `Permanently deleted ${ids.length} archived applications and files.`,
      req,
    });

    await client.query('COMMIT');

    // 5. Delete physical files from disk (After commit, non-blocking)
    for (const file of files) {
      if (file.file_path && fs.existsSync(file.file_path)) {
        fs.promises.unlink(file.file_path).catch(err => console.error("Disk Delete Error:", err.message));
      }
    }

    res.json({ success: true, count: ids.length });
  } catch (err) {
    if (client) await client.query('ROLLBACK');
    console.error("Archive Delete Error:", err);
    res.status(500).json({ 
      error: 'Failed to delete archive permanently', 
      details: err.message 
    });
  } finally {
    client.release();
  }
});

export default router;