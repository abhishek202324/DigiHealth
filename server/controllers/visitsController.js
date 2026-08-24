import db from '../config/db.js';
import { nanoid } from 'nanoid';

// --- MEDICAL VISITS ---

export const getVisits = (req, res) => {
  try {
    const userId = req.user.id;
    const visits = db.prepare(`
      SELECT v.*,
        (SELECT COUNT(*) FROM prescriptions p WHERE p.visit_id = v.id) as prescriptions_count,
        (SELECT COUNT(*) FROM medical_reports r WHERE r.visit_id = v.id) as reports_count
      FROM medical_visits v
      WHERE v.user_id = ?
      ORDER BY v.visit_date DESC, v.created_at DESC
    `).all(userId);

    res.json({ visits });
  } catch (error) {
    console.error('getVisits error:', error);
    res.status(500).json({ error: 'Failed to retrieve medical visits.' });
  }
};

export const getVisitById = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const visit = db.prepare(`
      SELECT * FROM medical_visits WHERE id = ? AND user_id = ?
    `).get(id, userId);

    if (!visit) {
      return res.status(404).json({ error: 'Medical visit not found.' });
    }

    const prescriptions = db.prepare(`
      SELECT * FROM prescriptions WHERE visit_id = ? AND user_id = ? ORDER BY prescription_date DESC
    `).all(id, userId);

    const reports = db.prepare(`
      SELECT * FROM medical_reports WHERE visit_id = ? AND user_id = ? ORDER BY report_date DESC
    `).all(id, userId);

    res.json({ visit, prescriptions, reports });
  } catch (error) {
    console.error('getVisitById error:', error);
    res.status(500).json({ error: 'Failed to retrieve medical visit details.' });
  }
};

export const createVisit = (req, res) => {
  try {
    const userId = req.user.id;
    const {
      doctor_id, doctor_name, hospital_id, hospital_name, specialization,
      visit_date, reason, diagnosis, notes, follow_up_date, medicines_text
    } = req.body;

    if (!visit_date || !reason) {
      return res.status(400).json({ error: 'Visit date and reason for visit are required.' });
    }

    const id = `visit_${nanoid(10)}`;

    db.prepare(`
      INSERT INTO medical_visits (
        id, user_id, doctor_id, doctor_name, hospital_id, hospital_name, specialization,
        visit_date, reason, diagnosis, notes, follow_up_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, userId, doctor_id || null, doctor_name || null, hospital_id || null,
      hospital_name || null, specialization || null,
      visit_date, reason, diagnosis || null, notes || null, follow_up_date || null
    );

    // If a prescription file or medicines were provided in the same form, create prescription record
    if (req.file || (medicines_text && medicines_text.trim())) {
      const rxId = `rx_${nanoid(10)}`;
      let file_url = null;
      let file_type = null;
      let file_name = null;
      let file_size = null;

      if (req.file) {
        file_url = `/uploads/${req.file.filename}`;
        file_type = req.file.mimetype;
        file_name = req.file.originalname;
        file_size = req.file.size;
      }

      db.prepare(`
        INSERT INTO prescriptions (
          id, user_id, visit_id, title, doctor_name, prescription_date,
          file_url, file_type, file_name, file_size, medicines_text, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        rxId, userId, id, `Prescription - ${reason.substring(0, 30)}`, doctor_name || null,
        visit_date, file_url, file_type, file_name, file_size, medicines_text || null, notes || null
      );
    }

    // Auto-save doctor or hospital if newly entered
    if (doctor_name && !doctor_id) {
      const existingDoc = db.prepare('SELECT id FROM doctors WHERE user_id = ? AND LOWER(name) = LOWER(?)').get(userId, doctor_name.trim());
      if (!existingDoc) {
        db.prepare('INSERT INTO doctors (id, user_id, name, specialization) VALUES (?, ?, ?, ?)')
          .run(`doc_${nanoid(8)}`, userId, doctor_name.trim(), specialization || null);
      }
    }

    if (hospital_name && !hospital_id) {
      const existingHosp = db.prepare('SELECT id FROM hospitals WHERE user_id = ? AND LOWER(name) = LOWER(?)').get(userId, hospital_name.trim());
      if (!existingHosp) {
        db.prepare('INSERT INTO hospitals (id, user_id, name) VALUES (?, ?, ?)')
          .run(`hosp_${nanoid(8)}`, userId, hospital_name.trim());
      }
    }

    const newVisit = db.prepare('SELECT * FROM medical_visits WHERE id = ?').get(id);

    res.status(201).json({ message: 'Medical visit recorded successfully.', visit: newVisit });
  } catch (error) {
    console.error('createVisit error:', error);
    res.status(500).json({ error: 'Failed to create medical visit.' });
  }
};

export const updateVisit = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const {
      doctor_name, hospital_name, specialization,
      visit_date, reason, diagnosis, notes, follow_up_date
    } = req.body;

    const existing = db.prepare('SELECT id FROM medical_visits WHERE id = ? AND user_id = ?').get(id, userId);
    if (!existing) {
      return res.status(404).json({ error: 'Visit record not found.' });
    }

    db.prepare(`
      UPDATE medical_visits SET
        doctor_name = ?, hospital_name = ?, specialization = ?,
        visit_date = ?, reason = ?, diagnosis = ?, notes = ?, follow_up_date = ?,
        updated_at = datetime('now')
      WHERE id = ? AND user_id = ?
    `).run(
      doctor_name || null, hospital_name || null, specialization || null,
      visit_date, reason, diagnosis || null, notes || null, follow_up_date || null,
      id, userId
    );

    const updated = db.prepare('SELECT * FROM medical_visits WHERE id = ?').get(id);
    res.json({ message: 'Visit updated successfully.', visit: updated });
  } catch (error) {
    console.error('updateVisit error:', error);
    res.status(500).json({ error: 'Failed to update visit record.' });
  }
};

export const deleteVisit = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = db.prepare('DELETE FROM medical_visits WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Visit record not found or already deleted.' });
    }

    res.json({ message: 'Medical visit and associated links removed.' });
  } catch (error) {
    console.error('deleteVisit error:', error);
    res.status(500).json({ error: 'Failed to delete visit.' });
  }
};

// --- DIRECTORY HELPERS (Doctors & Hospitals) ---

export const getDoctors = (req, res) => {
  try {
    const userId = req.user.id;
    const doctors = db.prepare(`
      SELECT d.*, h.name as hospital_name
      FROM doctors d
      LEFT JOIN hospitals h ON d.hospital_id = h.id
      WHERE d.user_id = ?
      ORDER BY d.name ASC
    `).all(userId);

    res.json({ doctors });
  } catch (error) {
    console.error('getDoctors error:', error);
    res.status(500).json({ error: 'Failed to load doctors list.' });
  }
};

export const getHospitals = (req, res) => {
  try {
    const userId = req.user.id;
    const hospitals = db.prepare('SELECT * FROM hospitals WHERE user_id = ? ORDER BY name ASC').all(userId);
    res.json({ hospitals });
  } catch (error) {
    console.error('getHospitals error:', error);
    res.status(500).json({ error: 'Failed to load hospitals list.' });
  }
};
