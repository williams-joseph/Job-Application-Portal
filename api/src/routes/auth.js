import express from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import pool from '../db.js';

const router = express.Router();

// ─── AUDIT LOGGER ────────────────────────────────────────────────
export async function logAction({ adminId, adminName, adminEmail, action, details, req }) {
  try {
    const ip = req?.headers?.['x-forwarded-for'] || req?.socket?.remoteAddress || null;
    await pool.query(
      `INSERT INTO audit_logs (admin_id, admin_name, admin_email, action, details, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [adminId || null, adminName, adminEmail, action, details || null, ip]
    );
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

// POST admin login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  try {
    const { rows } = await pool.query(
      `SELECT * FROM admin_users WHERE email = $1`,
      [email]
    );
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = rows[0];

    let valid = false;
    if (admin.password.startsWith('$2')) {
      valid = await bcrypt.compare(password, admin.password);
    } else {
      valid = password === admin.password;
    }

    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Auto-hash plain text password on first login
    if (!admin.password.startsWith('$2')) {
      const hashed = await bcrypt.hash(password, 10);
      await pool.query(
        `UPDATE admin_users SET password = $1 WHERE id = $2`,
        [hashed, admin.id]
      );
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '10m' }
    );

    await logAction({
      adminId: admin.id, adminName: admin.name, adminEmail: admin.email,
      action: 'LOGIN', details: `${admin.name} logged in`, req,
    });

    res.json({ token, name: admin.name, email: admin.email, role: admin.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

// POST create new admin user
router.post('/register', async (req, res) => {
  const { email, password, name, role = 'admin' } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password and name are required' });
  }
  try {
    const hashed = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO admin_users (email, password, name, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, email, name, role, created_at`,
      [email, hashed, name, role]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An admin with this email already exists' });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to create admin user' });
  }
});

// GET all admin users
router.get('/admins', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, email, name, role, created_at FROM admin_users ORDER BY created_at ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch admin users' });
  }
});

// PATCH update admin user
router.patch('/admins/:id', async (req, res) => {
  const { id } = req.params;
  const { email, password, name, role } = req.body;
  try {
    let query, params;
    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      query = `UPDATE admin_users SET email=$1, name=$2, role=$3, password=$4 WHERE id=$5 RETURNING id, email, name, role, created_at`;
      params = [email, name, role, hashed, id];
    } else {
      query = `UPDATE admin_users SET email=$1, name=$2, role=$3 WHERE id=$4 RETURNING id, email, name, role, created_at`;
      params = [email, name, role, id];
    }
    const { rows } = await pool.query(query, params);
    if (rows.length === 0) return res.status(404).json({ error: 'Admin not found' });
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already in use' });
    console.error(err);
    res.status(500).json({ error: 'Failed to update admin user' });
  }
});

// DELETE admin user
router.delete('/admins/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(`DELETE FROM admin_users WHERE id = $1`, [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete admin user' });
  }
});

// GET audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

export default router;