-- ECOWAS CCJ Job Application Portal
-- Database Schema (PostgreSQL)

-- 1. Positions Table
CREATE TABLE IF NOT EXISTS positions (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active', -- active, closed
    opens_at TIMESTAMP,
    closes_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Applications Table
CREATE TABLE IF NOT EXISTS applications (
    id SERIAL PRIMARY KEY,
    reference_number VARCHAR(50) UNIQUE,
    position_ids INTEGER[] DEFAULT '{}', -- Array of position IDs
    ecowas_type VARCHAR(10), -- INT (Internal), EXT (External)
    ecowas_institution TEXT,
    first_name VARCHAR(100) NOT NULL,
    second_name VARCHAR(100),
    family_name VARCHAR(100) NOT NULL,
    gender VARCHAR(20),
    dob DATE,
    marital_status VARCHAR(20),
    nationality VARCHAR(100),
    address TEXT,
    city VARCHAR(100),
    country_of_residence VARCHAR(100),
    email VARCHAR(255) NOT NULL,
    mobile VARCHAR(50),
    languages JSONB DEFAULT '[]',
    education JSONB DEFAULT '[]',
    qualifications JSONB DEFAULT '[]',
    experience JSONB DEFAULT '[]',
    referees JSONB DEFAULT '[]',
    covering_letter TEXT,
    status VARCHAR(20) DEFAULT 'active', -- active, archived
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Application Files Table (CVs and Application Letters)
CREATE TABLE IF NOT EXISTS application_files (
    id SERIAL PRIMARY KEY,
    application_id INTEGER REFERENCES applications(id) ON DELETE CASCADE,
    file_type VARCHAR(20), -- cv, app_letter
    file_name VARCHAR(255),
    file_path TEXT,
    file_size INTEGER,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Admin Users Table
CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role VARCHAR(20) DEFAULT 'admin', -- admin, superadmin
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. System Settings Table (SMTP Config, etc.)
CREATE TABLE IF NOT EXISTS system_settings (
    key VARCHAR(50) PRIMARY KEY,
    value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Audit Logs Table (Admin activity tracking)
CREATE TABLE IF NOT EXISTS audit_logs (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    admin_name VARCHAR(255),
    admin_email VARCHAR(255),
    action VARCHAR(100),
    details TEXT,
    ip_address VARCHAR(45),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- seed initial settings if not exists
INSERT INTO system_settings (key, value)
VALUES ('smtp_config', '{"host":"smtp.example.com","port":587,"secure":false,"user":"","pass":"","from":"CCJ Portal <noreply@courtecowas.org>"}')
ON CONFLICT (key) DO NOTHING;
-- seed default admin if not exists
-- (Uses plain text for first login; the system will auto-hash it on first entry)
INSERT INTO admin_users (name, email, password, role)
VALUES ('Ernest Amoakwa', 'eamoakwa@courtecowas.org', 'EA_Securedkey1', 'superadmin')
ON CONFLICT (email) DO NOTHING;
