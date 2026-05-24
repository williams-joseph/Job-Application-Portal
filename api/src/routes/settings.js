import express from 'express';
import pool from '../db.js';
import { logAction } from './auth.js';

const router = express.Router();

// GET settings (admin)
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT key, value FROM system_settings`);
    const settings = {};
    rows.forEach(r => {
      try {
        settings[r.key] = JSON.parse(r.value);
      } catch {
        settings[r.key] = r.value;
      }
    });
    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// PATCH update smtp_config
router.patch('/smtp', async (req, res) => {
  const { host, port, secure, user, pass, from } = req.body;
  try {
    const newConfig = JSON.stringify({ host, port, secure, user, pass, from });
    await pool.query(
      `INSERT INTO system_settings (key, value) VALUES ('smtp_config', $1)
       ON CONFLICT (key) DO UPDATE SET value = $1, updated_at = now()`,
      [newConfig]
    );
    
    // Log the change
    const authHeader = req.headers.authorization;
    if (authHeader) {
      // We could decode token here if needed, but for now just log it
      await logAction({
        adminName: 'Admin',
        adminEmail: 'System',
        action: 'SETTINGS_UPDATED',
        details: 'Updated SMTP configuration',
        req
      });
    }

    res.json({ success: true, config: JSON.parse(newConfig) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update SMTP settings' });
  }
});

export default router;
