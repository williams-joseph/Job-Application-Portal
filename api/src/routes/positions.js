import express from 'express';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { logAction } from './auth.js';

const router = express.Router();

// Helper to extract admin from JWT token
function getAdmin(req) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return null;
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// GET all positions (admin — all statuses)
router.get('/', async (req, res) => {
  try {
    // 1. Automatically close positions where deadline passed
    await pool.query(`
      UPDATE positions 
      SET status = 'closed', opens_at = NULL, closes_at = NULL
      WHERE status = 'active' AND closes_at < now()
    `);

    // 2. Fetch all
    const { rows } = await pool.query(
      `SELECT id, code, title, email, status, created_at, opens_at, closes_at
       FROM positions ORDER BY created_at ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch positions' });
  }
});

// GET active positions only (for applicant portal)
router.get('/active', async (req, res) => {
  try {
    // 1. Automatically close positions where deadline passed
    await pool.query(`
      UPDATE positions 
      SET status = 'closed', opens_at = NULL, closes_at = NULL
      WHERE status = 'active' AND closes_at < now()
    `);

    // 2. Fetch actives
    const { rows } = await pool.query(
      `SELECT id, code, title, email
       FROM positions 
       WHERE status = 'active'
       AND (opens_at IS NULL OR opens_at <= now())
       AND (closes_at IS NULL OR closes_at >= now())
       ORDER BY created_at ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch positions' });
  }
});

// POST create new position (admin)
router.post('/', async (req, res) => {
  const { code, title, email = '', status = 'active', opens_at, closes_at } = req.body;
  if (!code || !title) {
    return res.status(400).json({ error: 'code and title are required' });
  }
  try {
    const { rows } = await pool.query(
      `INSERT INTO positions (code, title, email, status, opens_at, closes_at)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [code.toUpperCase(), title, email, status, opens_at || null, closes_at || null]
    );

    const admin = getAdmin(req);
    if (admin) {
      await logAction({
        adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
        action: 'POSITION_CREATED',
        details: `Created position: ${title} (${code.toUpperCase()})`,
        req,
      });
    }

    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Position code already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to create position' });
  }
});

// PATCH update position (admin)
router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  const { code, title, email, status, opens_at, closes_at } = req.body;
  try {
    const fields = [];
    const params = [];
    let i = 1;

    if (code !== undefined) { fields.push(`code = $${i++}`); params.push(code.toUpperCase()); }
    if (title !== undefined) { fields.push(`title = $${i++}`); params.push(title); }
    if (email !== undefined) { fields.push(`email = $${i++}`); params.push(email); }
    if (status !== undefined) { fields.push(`status = $${i++}`); params.push(status); }
    if (opens_at !== undefined) { fields.push(`opens_at = $${i++}`); params.push(opens_at || null); }
    if (closes_at !== undefined) { fields.push(`closes_at = $${i++}`); params.push(closes_at || null); }

    if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

    params.push(id);
    const query = `UPDATE positions SET ${fields.join(', ')}, updated_at = now() WHERE id = $${params.length} RETURNING *`;
    
    const { rows } = await pool.query(query, params);
    if (rows.length === 0) return res.status(404).json({ error: 'Position not found' });

    const admin = getAdmin(req);
    if (admin) {
      const action = status === 'closed' ? 'POSITION_CLOSED'
        : status === 'active' ? 'POSITION_REOPENED'
        : 'POSITION_UPDATED';
      await logAction({
        adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
        action,
        details: `Updated position: ${rows[0].title} (${rows[0].code})`,
        req,
      });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update position' });
  }
});

// DELETE position (admin)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const { rows } = await pool.query(
      `DELETE FROM positions WHERE id = $1 RETURNING *`, [id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Position not found' });

    const admin = getAdmin(req);
    if (admin) {
      await logAction({
        adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
        action: 'POSITION_DELETED',
        details: `Deleted position: ${rows[0].title} (${rows[0].code})`,
        req,
      });
    }

    res.json({ success: true, deleted: rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete position' });
  }
});

export default router;