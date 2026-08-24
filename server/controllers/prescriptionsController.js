import db from '../config/db.js';
import { nanoid } from 'nanoid';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getPrescriptions = (req, res) => {
  try {
    const userId = req.user.id;
    const { visitId } = req.query;

    let query = `
      SELECT p.*, v.reason as visit_reason, v.hospital_name
      FROM prescriptions p
      LEFT JOIN medical_visits v ON p.visit_id = v.id
      WHERE p.user_id = ?
    `;
    const params = [userId];

    if (visitId) {
      query += ' AND p.visit_id = ?';
      params.push(visitId);
    }

    query += ' ORDER BY p.prescription_date DESC, p.created_at DESC';

    const prescriptions = db.prepare(query).all(...params);
    res.json({ prescriptions });
  } catch (error) {
    console.error('getPrescriptions error:', error);
    res.status(500).json({ error: 'Failed to retrieve prescriptions.' });
  }
};

export const getPrescriptionById = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const prescription = db.prepare(`
      SELECT p.*, v.reason as visit_reason, v.hospital_name, v.specialization
      FROM prescriptions p
      LEFT JOIN medical_visits v ON p.visit_id = v.id
      WHERE p.id = ? AND p.user_id = ?
    `).get(id, userId);

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found.' });
    }

    res.json({ prescription });
  } catch (error) {
    console.error('getPrescriptionById error:', error);
    res.status(500).json({ error: 'Failed to retrieve prescription details.' });
  }
};

export const uploadPrescription = (req, res) => {
  try {
    const userId = req.user.id;
    const { title, doctor_name, prescription_date, visit_id, medicines_text, notes } = req.body;

    if (!title || !prescription_date) {
      return res.status(400).json({ error: 'Title and prescription date are required.' });
    }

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

    const id = `rx_${nanoid(10)}`;

    db.prepare(`
      INSERT INTO prescriptions (
        id, user_id, visit_id, title, doctor_name, prescription_date,
        file_url, file_type, file_name, file_size, medicines_text, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, userId, visit_id || null, title, doctor_name || null, prescription_date,
      file_url, file_type, file_name, file_size, medicines_text || null, notes || null
    );

    const newPrescription = db.prepare('SELECT * FROM prescriptions WHERE id = ?').get(id);

    res.status(201).json({
      message: 'Prescription document stored successfully.',
      prescription: newPrescription
    });
  } catch (error) {
    console.error('uploadPrescription error:', error);
    res.status(500).json({ error: 'Failed to upload and store prescription.' });
  }
};

export const deletePrescription = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const prescription = db.prepare('SELECT file_url FROM prescriptions WHERE id = ? AND user_id = ?').get(id, userId);
    if (!prescription) {
      return res.status(404).json({ error: 'Prescription record not found.' });
    }

    // Attempt to delete physical file if not a sample
    if (prescription.file_url && !prescription.file_url.includes('/samples/')) {
      const filename = prescription.file_url.replace('/uploads/', '');
      const filePath = path.resolve(__dirname, '../../uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.prepare('DELETE FROM prescriptions WHERE id = ? AND user_id = ?').run(id, userId);
    res.json({ message: 'Prescription deleted successfully.' });
  } catch (error) {
    console.error('deletePrescription error:', error);
    res.status(500).json({ error: 'Failed to delete prescription.' });
  }
};
