import pool from './src/db.js';

async function migrate() {
  try {
    console.log("Checking for columns in 'positions' table...");
    await pool.query(`
      ALTER TABLE positions 
      ADD COLUMN IF NOT EXISTS opens_at TIMESTAMP,
      ADD COLUMN IF NOT EXISTS closes_at TIMESTAMP;
    `);
    console.log("✅ Columns 'opens_at' and 'closes_at' added successfully.");
    
    console.log("Creating 'audit_logs' if it doesn't exist (from previous updates)...");
    await pool.query(`
      ALTER TABLE applications 
      ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active';
      
      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        admin_id INTEGER,
        admin_name VARCHAR(255),
        admin_email VARCHAR(255),
        action VARCHAR(100),
        details TEXT,
        ip_address VARCHAR(45),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("✅ Applications table status column and audit logs checked.");
    
    console.log("Making 'reference_number' nullable and removing unique constraint...");
    await pool.query(`
      ALTER TABLE applications 
      ALTER COLUMN reference_number DROP NOT NULL,
      DROP CONSTRAINT IF EXISTS applications_reference_number_key;
    `);
    console.log("✅ Reference number constraints updated.");

    console.log("Creating 'system_settings' table...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS system_settings (
        key VARCHAR(50) PRIMARY KEY,
        value TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    // Seed default SMTP settings if they don't exist
    const defaultSMTP = {
      host: "smtp.example.com",
      port: 587,
      secure: false,
      user: "",
      pass: "",
      from: "CCJ Portal <noreply@courtecowas.org>"
    };
    
    await pool.query(`
      INSERT INTO system_settings (key, value)
      VALUES ('smtp_config', $1)
      ON CONFLICT (key) DO NOTHING;
    `, [JSON.stringify(defaultSMTP)]);
    
    console.log("✅ System settings table and default SMTP config checked.");

    process.exit(0);
  } catch (err) {
    console.error("❌ Migration failed:", err.message);
    process.exit(1);
  }
}

migrate();
