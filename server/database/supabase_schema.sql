-- =========================================================================
-- MEDIVAULT - Personal Digital Medical Record Management System
-- Database Schema for PostgreSQL / Supabase
-- Designed & Developed by Abhishek Kumar (abhiprajapati906@gmail.com)
-- =========================================================================

-- Enable UUID extension if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    dob DATE,
    gender VARCHAR(32),
    blood_group VARCHAR(10),
    phone VARCHAR(32),
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(32),
    emergency_contact_relation VARCHAR(64),
    allergies TEXT,
    chronic_conditions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. HOSPITALS TABLE
CREATE TABLE IF NOT EXISTS hospitals (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    address TEXT,
    city VARCHAR(128),
    phone VARCHAR(32),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. DOCTORS TABLE
CREATE TABLE IF NOT EXISTS doctors (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
    hospital_id VARCHAR(64) REFERENCES hospitals(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    specialization VARCHAR(128),
    phone VARCHAR(32),
    email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. MEDICAL VISITS TABLE
CREATE TABLE IF NOT EXISTS medical_visits (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    doctor_id VARCHAR(64) REFERENCES doctors(id) ON DELETE SET NULL,
    doctor_name VARCHAR(255),
    hospital_id VARCHAR(64) REFERENCES hospitals(id) ON DELETE SET NULL,
    hospital_name VARCHAR(255),
    specialization VARCHAR(128),
    visit_date DATE NOT NULL,
    reason TEXT NOT NULL,
    diagnosis TEXT,
    notes TEXT,
    follow_up_date DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. PRESCRIPTIONS TABLE
CREATE TABLE IF NOT EXISTS prescriptions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    visit_id VARCHAR(64) REFERENCES medical_visits(id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    doctor_name VARCHAR(255),
    prescription_date DATE NOT NULL,
    file_url TEXT,
    file_type VARCHAR(64),
    file_name VARCHAR(255),
    file_size INTEGER,
    medicines_text TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. MEDICAL REPORTS TABLE
CREATE TABLE IF NOT EXISTS medical_reports (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    visit_id VARCHAR(64) REFERENCES medical_visits(id) ON DELETE SET NULL,
    report_title VARCHAR(255) NOT NULL,
    report_type VARCHAR(64) NOT NULL, -- Blood Test, Urine Test, X-Ray, MRI, CT Scan, Ultrasound, ECG, Biopsy, Other
    lab_name VARCHAR(255),
    report_date DATE NOT NULL,
    file_url TEXT,
    file_type VARCHAR(64),
    file_name VARCHAR(255),
    file_size INTEGER,
    summary TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. HEALTH VITALS TABLE
CREATE TABLE IF NOT EXISTS vitals (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    vital_type VARCHAR(64) NOT NULL, -- blood_pressure, pulse, weight, temperature, glucose, spo2
    value_primary NUMERIC NOT NULL,
    value_secondary NUMERIC, -- Diastolic for BP
    unit VARCHAR(32) NOT NULL,
    meal_context VARCHAR(32), -- fasting, post_meal, random (for glucose)
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. SHARED LINKS TABLE
CREATE TABLE IF NOT EXISTS shared_links (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(64) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE,
    pin_code VARCHAR(32),
    views_count INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. SHARED LINK ITEMS TABLE
CREATE TABLE IF NOT EXISTS shared_link_items (
    id VARCHAR(64) PRIMARY KEY,
    shared_link_id VARCHAR(64) NOT NULL REFERENCES shared_links(id) ON DELETE CASCADE,
    record_type VARCHAR(64) NOT NULL, -- visit, prescription, report, vitals
    record_id VARCHAR(64) NOT NULL
);

-- INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_visits_user ON medical_visits(user_id, visit_date DESC);
CREATE INDEX IF NOT EXISTS idx_prescriptions_user ON prescriptions(user_id, prescription_date DESC);
CREATE INDEX IF NOT EXISTS idx_reports_user ON medical_reports(user_id, report_date DESC);
CREATE INDEX IF NOT EXISTS idx_vitals_user ON vitals(user_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_shared_token ON shared_links(token);
