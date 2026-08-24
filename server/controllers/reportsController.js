import db from '../config/db.js';
import { nanoid } from 'nanoid';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getReports = (req, res) => {
  try {
    const userId = req.user.id;
    const { type, visitId } = req.query;

    let query = `
      SELECT r.*, v.reason as visit_reason, v.hospital_name, v.doctor_name
      FROM medical_reports r
      LEFT JOIN medical_visits v ON r.visit_id = v.id
      WHERE r.user_id = ?
    `;
    const params = [userId];

    if (type && type !== 'All') {
      query += ' AND r.report_type = ?';
      params.push(type);
    }

    if (visitId) {
      query += ' AND r.visit_id = ?';
      params.push(visitId);
    }

    query += ' ORDER BY r.report_date DESC, r.created_at DESC';

    const reports = db.prepare(query).all(...params);
    res.json({ reports });
  } catch (error) {
    console.error('getReports error:', error);
    res.status(500).json({ error: 'Failed to retrieve medical reports.' });
  }
};

export const getReportById = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const report = db.prepare(`
      SELECT r.*, v.reason as visit_reason, v.hospital_name, v.doctor_name, v.diagnosis
      FROM medical_reports r
      LEFT JOIN medical_visits v ON r.visit_id = v.id
      WHERE r.id = ? AND r.user_id = ?
    `).get(id, userId);

    if (!report) {
      return res.status(404).json({ error: 'Medical report not found.' });
    }

    res.json({ report });
  } catch (error) {
    console.error('getReportById error:', error);
    res.status(500).json({ error: 'Failed to retrieve report details.' });
  }
};

export const uploadReport = (req, res) => {
  try {
    const userId = req.user.id;
    const { report_title, report_type, lab_name, report_date, visit_id, summary, notes } = req.body;

    if (!report_title || !report_type || !report_date) {
      return res.status(400).json({ error: 'Report title, type, and test date are required.' });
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

    const id = `rep_${nanoid(10)}`;

    db.prepare(`
      INSERT INTO medical_reports (
        id, user_id, visit_id, report_title, report_type, lab_name, report_date,
        file_url, file_type, file_name, file_size, summary, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, userId, visit_id || null, report_title, report_type, lab_name || null, report_date,
      file_url, file_type, file_name, file_size, summary || null, notes || null
    );

    const newReport = db.prepare('SELECT * FROM medical_reports WHERE id = ?').get(id);

    res.status(201).json({
      message: 'Medical diagnostic report uploaded successfully.',
      report: newReport
    });
  } catch (error) {
    console.error('uploadReport error:', error);
    res.status(500).json({ error: 'Failed to upload diagnostic report.' });
  }
};

export const deleteReport = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const report = db.prepare('SELECT file_url FROM medical_reports WHERE id = ? AND user_id = ?').get(id, userId);
    if (!report) {
      return res.status(404).json({ error: 'Report record not found.' });
    }

    // Delete physical file if not a sample
    if (report.file_url && !report.file_url.includes('/samples/')) {
      const filename = report.file_url.replace('/uploads/', '');
      const filePath = path.resolve(__dirname, '../../uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    db.prepare('DELETE FROM medical_reports WHERE id = ? AND user_id = ?').run(id, userId);
    res.json({ message: 'Medical report deleted successfully.' });
  } catch (error) {
    console.error('deleteReport error:', error);
    res.status(500).json({ error: 'Failed to delete report.' });
  }
};
