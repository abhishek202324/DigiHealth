import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure data directory exists
const dbPath = path.resolve(__dirname, '../../medivault.db');
const db = new Database(dbPath);

// Enable Foreign Key support and WAL mode for high concurrency
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  console.log('[Database] Initializing SQLite database schema...');

  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      dob TEXT,
      gender TEXT,
      blood_group TEXT,
      phone TEXT,
      emergency_contact_name TEXT,
      emergency_contact_phone TEXT,
      emergency_contact_relation TEXT,
      allergies TEXT,
      chronic_conditions TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hospitals (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      address TEXT,
      city TEXT,
      phone TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      hospital_id TEXT REFERENCES hospitals(id) ON DELETE SET NULL,
      name TEXT NOT NULL,
      specialization TEXT,
      phone TEXT,
      email TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medical_visits (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      doctor_id TEXT REFERENCES doctors(id) ON DELETE SET NULL,
      doctor_name TEXT,
      hospital_id TEXT REFERENCES hospitals(id) ON DELETE SET NULL,
      hospital_name TEXT,
      specialization TEXT,
      visit_date TEXT NOT NULL,
      reason TEXT NOT NULL,
      diagnosis TEXT,
      notes TEXT,
      follow_up_date TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      visit_id TEXT REFERENCES medical_visits(id) ON DELETE SET NULL,
      title TEXT NOT NULL,
      doctor_name TEXT,
      prescription_date TEXT NOT NULL,
      file_url TEXT,
      file_type TEXT,
      file_name TEXT,
      file_size INTEGER,
      medicines_text TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS medical_reports (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      visit_id TEXT REFERENCES medical_visits(id) ON DELETE SET NULL,
      report_title TEXT NOT NULL,
      report_type TEXT NOT NULL,
      lab_name TEXT,
      report_date TEXT NOT NULL,
      file_url TEXT,
      file_type TEXT,
      file_name TEXT,
      file_size INTEGER,
      summary TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS vitals (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      vital_type TEXT NOT NULL,
      value_primary REAL NOT NULL,
      value_secondary REAL,
      unit TEXT NOT NULL,
      meal_context TEXT,
      recorded_at TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shared_links (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      expires_at TEXT,
      pin_code TEXT,
      views_count INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS shared_link_items (
      id TEXT PRIMARY KEY,
      shared_link_id TEXT NOT NULL REFERENCES shared_links(id) ON DELETE CASCADE,
      record_type TEXT NOT NULL,
      record_id TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_visits_user ON medical_visits(user_id, visit_date DESC);
    CREATE INDEX IF NOT EXISTS idx_prescriptions_user ON prescriptions(user_id, prescription_date DESC);
    CREATE INDEX IF NOT EXISTS idx_reports_user ON medical_reports(user_id, report_date DESC);
    CREATE INDEX IF NOT EXISTS idx_vitals_user ON vitals(user_id, recorded_at DESC);
    CREATE INDEX IF NOT EXISTS idx_shared_token ON shared_links(token);
  `;

  db.exec(schema);
  console.log('[Database] Schema initialized successfully.');
  seedDemoDataIfEmpty();
}

function seedDemoDataIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (userCount > 0) {
    return;
  }

  console.log('[Database] Seeding initial demo patient data...');
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('demo123', salt);

  const demoUserId = 'usr_demo_patient_01';
  
  // 1. Create Demo User
  db.prepare(`
    INSERT INTO users (
      id, name, email, password_hash, dob, gender, blood_group, phone,
      emergency_contact_name, emergency_contact_phone, emergency_contact_relation,
      allergies, chronic_conditions
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    demoUserId,
    'Abhishek Kumar',
    'abhiprajapati906@gmail.com',
    passwordHash,
    '1999-07-14',
    'Male',
    'O+',
    '+91 98765 43210',
    'Rajesh Kumar (Father)',
    '+91 98765 12345',
    'Father',
    'Penicillin, Dust Mites',
    'Mild Asthma, Seasonal Allergies'
  );

  // 2. Demo Hospitals
  const h1 = 'hosp_apollo_01';
  const h2 = 'hosp_max_02';
  db.prepare('INSERT INTO hospitals (id, user_id, name, address, city, phone) VALUES (?, ?, ?, ?, ?, ?)').run(
    h1, demoUserId, 'Apollo Multispeciality Hospital', 'Sarita Vihar, Mathura Road', 'New Delhi', '+91 11 2692 5858'
  );
  db.prepare('INSERT INTO hospitals (id, user_id, name, address, city, phone) VALUES (?, ?, ?, ?, ?, ?)').run(
    h2, demoUserId, 'Max Super Speciality Hospital', '1, 2, Press Enclave Road, Saket', 'New Delhi', '+91 11 2651 5050'
  );

  // 3. Demo Doctors
  const d1 = 'doc_sharma_01';
  const d2 = 'doc_kapoor_02';
  const d3 = 'doc_verma_03';
  db.prepare('INSERT INTO doctors (id, user_id, hospital_id, name, specialization, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    d1, demoUserId, h1, 'Dr. Rajiv Sharma', 'Pulmonologist & Chest Specialist', '+91 98111 22334', 'dr.sharma@apollo.org'
  );
  db.prepare('INSERT INTO doctors (id, user_id, hospital_id, name, specialization, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    d2, demoUserId, h2, 'Dr. Ananya Kapoor', 'General Physician & Internal Medicine', '+91 98222 33445', 'ananya.kapoor@maxhealthcare.com'
  );
  db.prepare('INSERT INTO doctors (id, user_id, hospital_id, name, specialization, phone, email) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
    d3, demoUserId, h1, 'Dr. Vikram Verma', 'Cardiologist', '+91 98333 44556', 'v.verma@apollo.org'
  );

  // 4. Demo Medical Visits
  const v1 = 'visit_01';
  const v2 = 'visit_02';
  const v3 = 'visit_03';

  db.prepare(`
    INSERT INTO medical_visits (
      id, user_id, doctor_id, doctor_name, hospital_id, hospital_name, specialization,
      visit_date, reason, diagnosis, notes, follow_up_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    v1, demoUserId, d1, 'Dr. Rajiv Sharma', h1, 'Apollo Multispeciality Hospital', 'Pulmonologist',
    '2026-08-15', 'Dry cough, seasonal chest tightness and mild breathlessness in mornings',
    'Allergic Bronchitis exacerbated by humidity',
    'Advised steam inhalation, inhaler course for 10 days, and complete lipid & CBC panel.',
    '2026-09-15'
  );

  db.prepare(`
    INSERT INTO medical_visits (
      id, user_id, doctor_id, doctor_name, hospital_id, hospital_name, specialization,
      visit_date, reason, diagnosis, notes, follow_up_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    v2, demoUserId, d2, 'Dr. Ananya Kapoor', h2, 'Max Super Speciality Hospital', 'General Physician',
    '2026-07-10', 'Routine annual health checkup and persistent mild fatigue',
    'Mild Vitamin D3 deficiency and borderline elevated LDL cholesterol',
    'Prescribed Cholecalciferol 60,000 IU weekly for 8 weeks. Diet modifications recommended.',
    '2026-10-10'
  );

  db.prepare(`
    INSERT INTO medical_visits (
      id, user_id, doctor_id, doctor_name, hospital_id, hospital_name, specialization,
      visit_date, reason, diagnosis, notes, follow_up_date
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    v3, demoUserId, d3, 'Dr. Vikram Verma', h1, 'Apollo Multispeciality Hospital', 'Cardiologist',
    '2026-05-20', 'Mild palpitations during high intensity cardio workouts',
    'Normal sinus rhythm with benign sinus tachycardia under exertion. Normal ECG.',
    'No structural cardiac abnormality. Keep hydration high and record BP weekly.',
    null
  );

  // 5. Demo Prescriptions
  db.prepare(`
    INSERT INTO prescriptions (
      id, user_id, visit_id, title, doctor_name, prescription_date,
      file_url, file_type, file_name, file_size, medicines_text, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'rx_01', demoUserId, v1, 'Bronchitis Treatment & Inhaler Protocol', 'Dr. Rajiv Sharma', '2026-08-15',
    '/uploads/samples/sample_rx_pulmonary.png', 'image/png', 'Pulmonary_Prescription_Aug2026.png', 245000,
    '1. Budecort 200 Inhaler (2 puffs twice daily)\n2. Montair-LC (1 tab at night for 15 days)\n3. Levosulpiride 25mg SOS',
    'Avoid ice-cold beverages and heavy dust exposure.'
  );

  db.prepare(`
    INSERT INTO prescriptions (
      id, user_id, visit_id, title, doctor_name, prescription_date,
      file_url, file_type, file_name, file_size, medicines_text, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'rx_02', demoUserId, v2, 'Vitamin D3 Supplementation Plan', 'Dr. Ananya Kapoor', '2026-07-10',
    '/uploads/samples/sample_rx_general.png', 'image/png', 'General_Medicine_Prescription_July2026.png', 198000,
    '1. Calcirol 60K Granules (1 sachet with warm milk once weekly on Sundays for 8 weeks)\n2. Becosules-Z (1 capsule daily after breakfast for 30 days)',
    'Repeat 25-OH Vitamin D test after 2 months.'
  );

  // 6. Demo Medical Reports
  db.prepare(`
    INSERT INTO medical_reports (
      id, user_id, visit_id, report_title, report_type, lab_name, report_date,
      file_url, file_type, file_name, file_size, summary, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'rep_01', demoUserId, v1, 'Complete Blood Count (CBC) & ESR', 'Blood Test', 'Dr. Lal PathLabs', '2026-08-16',
    '/uploads/samples/sample_report_cbc.png', 'image/png', 'CBC_Panel_August2026.png', 320000,
    'Hemoglobin: 15.2 g/dL (Normal: 13.5-17.5). Total Leukocyte Count (TLC): 7,800 /uL. Absolute Eosinophil Count slightly elevated (480 /uL). Platelet count normal at 285k.',
    'Allergic markers consistent with seasonal bronchitis.'
  );

  db.prepare(`
    INSERT INTO medical_reports (
      id, user_id, visit_id, report_title, report_type, lab_name, report_date,
      file_url, file_type, file_name, file_size, summary, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'rep_02', demoUserId, v2, 'Comprehensive Lipid Profile & Vitamin D3 Panel', 'Blood Test', 'Max Diagnostic Center', '2026-07-11',
    '/uploads/samples/sample_report_lipid.png', 'image/png', 'Lipid_Vitamin_Panel_July2026.png', 410000,
    'Serum 25-OH Vitamin D: 16.4 ng/mL (Deficient <20). Total Cholesterol: 198 mg/dL. HDL: 52 mg/dL. LDL: 124 mg/dL. Triglycerides: 110 mg/dL.',
    'Vitamin D deficiency identified; started on oral therapy.'
  );

  db.prepare(`
    INSERT INTO medical_reports (
      id, user_id, visit_id, report_title, report_type, lab_name, report_date,
      file_url, file_type, file_name, file_size, summary, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'rep_03', demoUserId, v3, '12-Lead Electrocardiogram (ECG / EKG)', 'ECG', 'Apollo Heart Institute', '2026-05-20',
    '/uploads/samples/sample_report_ecg.png', 'image/png', 'ECG_Tracing_May2026.png', 280000,
    'Heart Rate: 74 BPM. Normal Axis, normal PR & QTc intervals. No ST-T changes or signs of ischemia. Normal resting ECG.',
    'Cleared for moderate cardiovascular exercise.'
  );

  // 7. Demo Vitals (Time series across past months)
  const vitalsData = [
    // Blood Pressure (Systolic / Diastolic)
    { type: 'blood_pressure', p: 118, s: 78, unit: 'mmHg', date: '2026-08-24 08:30:00', notes: 'Morning rest reading' },
    { type: 'blood_pressure', p: 122, s: 82, unit: 'mmHg', date: '2026-08-18 19:15:00', notes: 'Evening check after work' },
    { type: 'blood_pressure', p: 120, s: 80, unit: 'mmHg', date: '2026-08-10 09:00:00', notes: 'Normal resting' },
    { type: 'blood_pressure', p: 126, s: 84, unit: 'mmHg', date: '2026-07-28 18:45:00', notes: 'Post walk' },
    { type: 'blood_pressure', p: 119, s: 79, unit: 'mmHg', date: '2026-07-12 08:15:00', notes: 'Pre-breakfast' },

    // Pulse
    { type: 'pulse', p: 72, s: null, unit: 'BPM', date: '2026-08-24 08:30:00', notes: 'Resting pulse' },
    { type: 'pulse', p: 76, s: null, unit: 'BPM', date: '2026-08-18 19:15:00', notes: 'Normal' },
    { type: 'pulse', p: 70, s: null, unit: 'BPM', date: '2026-08-10 09:00:00', notes: 'Resting' },
    { type: 'pulse', p: 74, s: null, unit: 'BPM', date: '2026-07-28 18:45:00', notes: 'Post light jog' },
    { type: 'pulse', p: 68, s: null, unit: 'BPM', date: '2026-07-12 08:15:00', notes: 'Waking' },

    // Weight
    { type: 'weight', p: 69.5, s: null, unit: 'kg', date: '2026-08-24 07:45:00', notes: 'Morning empty stomach' },
    { type: 'weight', p: 70.2, s: null, unit: 'kg', date: '2026-08-10 07:30:00', notes: 'Weekly check' },
    { type: 'weight', p: 71.0, s: null, unit: 'kg', date: '2026-07-25 07:30:00', notes: 'After travel' },
    { type: 'weight', p: 71.8, s: null, unit: 'kg', date: '2026-07-05 07:30:00', notes: 'Diet modification started' },
    { type: 'weight', p: 72.5, s: null, unit: 'kg', date: '2026-06-15 07:30:00', notes: 'Baseline' },

    // Blood Glucose
    { type: 'glucose', p: 92, s: null, unit: 'mg/dL', ctx: 'fasting', date: '2026-08-22 08:00:00', notes: 'Fasting 10 hrs' },
    { type: 'glucose', p: 128, s: null, unit: 'mg/dL', ctx: 'post_meal', date: '2026-08-22 14:00:00', notes: '2 hrs post lunch' },
    { type: 'glucose', p: 95, s: null, unit: 'mg/dL', ctx: 'fasting', date: '2026-08-08 08:00:00', notes: 'Normal fasting' },
    { type: 'glucose', p: 134, s: null, unit: 'mg/dL', ctx: 'post_meal', date: '2026-08-08 14:00:00', notes: 'Post celebration meal' },
    { type: 'glucose', p: 98, s: null, unit: 'mg/dL', ctx: 'fasting', date: '2026-07-15 08:00:00', notes: 'Fasting' },

    // SpO2
    { type: 'spo2', p: 99, s: null, unit: '%', date: '2026-08-24 08:30:00', notes: 'Normal ambient air' },
    { type: 'spo2', p: 98, s: null, unit: '%', date: '2026-08-15 11:00:00', notes: 'During clinic visit' },
    { type: 'spo2', p: 99, s: null, unit: '%', date: '2026-07-10 10:30:00', notes: 'Checkup' },

    // Body Temperature
    { type: 'temperature', p: 98.4, s: null, unit: '°F', date: '2026-08-24 08:30:00', notes: 'Normal oral temp' },
    { type: 'temperature', p: 99.2, s: null, unit: '°F', date: '2026-08-14 20:00:00', notes: 'Mild evening feverish sensation' },
    { type: 'temperature', p: 98.6, s: null, unit: '°F', date: '2026-07-10 10:00:00', notes: 'Normal' }
  ];

  const insertVital = db.prepare(`
    INSERT INTO vitals (
      id, user_id, vital_type, value_primary, value_secondary, unit, meal_context, recorded_at, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  vitalsData.forEach((v, idx) => {
    insertVital.run(`vit_${idx + 1}`, demoUserId, v.type, v.p, v.s, v.unit, v.ctx || null, v.date, v.notes);
  });

  // 8. Demo Shared Link
  const shareId = 'share_demo_01';
  const shareToken = 'doc_share_demo_77';
  db.prepare(`
    INSERT INTO shared_links (
      id, user_id, token, title, expires_at, pin_code, views_count, is_active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    shareId, demoUserId, shareToken, 'Consultation with Dr. Sharma (Chest Specialist)',
    '2026-09-30 23:59:59', null, 3, 1
  );

  db.prepare('INSERT INTO shared_link_items (id, shared_link_id, record_type, record_id) VALUES (?, ?, ?, ?)').run('sli_1', shareId, 'visit', v1);
  db.prepare('INSERT INTO shared_link_items (id, shared_link_id, record_type, record_id) VALUES (?, ?, ?, ?)').run('sli_2', shareId, 'prescription', 'rx_01');
  db.prepare('INSERT INTO shared_link_items (id, shared_link_id, record_type, record_id) VALUES (?, ?, ?, ?)').run('sli_3', shareId, 'report', 'rep_01');

  console.log('[Database] Demo data seeded successfully for test account: abhiprajapati906@gmail.com / demo123');
}

export default db;
