import db from '../config/db.js';
import { nanoid } from 'nanoid';
import bcrypt from 'bcryptjs';

export const getSharedLinks = (req, res) => {
  try {
    const userId = req.user.id;
    const links = db.prepare(`
      SELECT sl.*,
        (SELECT COUNT(*) FROM shared_link_items sli WHERE sli.shared_link_id = sl.id) as total_items_count
      FROM shared_links sl
      WHERE sl.user_id = ?
      ORDER BY sl.created_at DESC
    `).all(userId);

    res.json({ links });
  } catch (error) {
    console.error('getSharedLinks error:', error);
    res.status(500).json({ error: 'Failed to retrieve share links.' });
  }
};

export const createShareLink = (req, res) => {
  try {
    const userId = req.user.id;
    const { title, duration_hours, pin_code, items } = req.body;

    if (!title || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Please provide a title and select at least one record to share.' });
    }

    const shareId = `share_${nanoid(10)}`;
    const token = `medivault_${nanoid(16)}`;

    let expiresAt = null;
    if (duration_hours && Number(duration_hours) > 0) {
      const expDate = new Date();
      expDate.setHours(expDate.getHours() + Number(duration_hours));
      expiresAt = expDate.toISOString().replace('T', ' ').substring(0, 19);
    }

    let hashedPin = null;
    if (pin_code && pin_code.trim().length >= 4) {
      hashedPin = bcrypt.hashSync(pin_code.trim(), 8);
    }

    db.prepare(`
      INSERT INTO shared_links (
        id, user_id, token, title, expires_at, pin_code, views_count, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, 0, 1)
    `).run(shareId, userId, token, title.trim(), expiresAt, hashedPin);

    // Insert selected item references
    const insertItem = db.prepare(`
      INSERT INTO shared_link_items (id, shared_link_id, record_type, record_id)
      VALUES (?, ?, ?, ?)
    `);

    for (const item of items) {
      if (item.type && item.id) {
        insertItem.run(`sli_${nanoid(10)}`, shareId, item.type, item.id);
      }
    }

    const newLink = db.prepare('SELECT * FROM shared_links WHERE id = ?').get(shareId);

    res.status(201).json({
      message: 'Secure share link generated successfully.',
      link: newLink,
      shareUrl: `/shared/${token}`
    });
  } catch (error) {
    console.error('createShareLink error:', error);
    res.status(500).json({ error: 'Failed to generate share link.' });
  }
};

export const revokeShareLink = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = db.prepare('UPDATE shared_links SET is_active = 0 WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Share link not found.' });
    }

    res.json({ message: 'Share link revoked. Access has been immediately cut off.' });
  } catch (error) {
    console.error('revokeShareLink error:', error);
    res.status(500).json({ error: 'Failed to revoke link.' });
  }
};

export const deleteShareLink = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = db.prepare('DELETE FROM shared_links WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Share link not found.' });
    }

    res.json({ message: 'Share link deleted permanently.' });
  } catch (error) {
    console.error('deleteShareLink error:', error);
    res.status(500).json({ error: 'Failed to delete share link.' });
  }
};

// --- DOCTOR PUBLIC PORTAL ENDPOINTS ---

export const getSharedRecordsForDoctor = (req, res) => {
  try {
    const { token } = req.params;
    const { pin } = req.query;

    const share = db.prepare('SELECT * FROM shared_links WHERE token = ?').get(token);
    if (!share) {
      return res.status(404).json({ error: 'Shared medical link is invalid or does not exist.' });
    }

    if (!share.is_active) {
      return res.status(410).json({ error: 'This medical share link has been revoked by the patient.' });
    }

    if (share.expires_at) {
      const now = new Date();
      const exp = new Date(share.expires_at.replace(' ', 'T') + 'Z');
      if (now > exp) {
        return res.status(410).json({ error: 'This medical share link has expired.' });
      }
    }

    // Check PIN if link is PIN protected
    if (share.pin_code) {
      if (!pin) {
        return res.status(401).json({
          requiresPin: true,
          title: share.title,
          message: 'This medical record is protected with a security access PIN.'
        });
      }
      const isPinValid = bcrypt.compareSync(pin.toString(), share.pin_code);
      if (!isPinValid) {
        return res.status(403).json({ requiresPin: true, error: 'Incorrect Security PIN.' });
      }
    }

    // Increment view count
    db.prepare('UPDATE shared_links SET views_count = views_count + 1 WHERE id = ?').run(share.id);

    // Fetch Patient summary (only basic safe information)
    const patient = db.prepare(`
      SELECT name, dob, gender, blood_group, allergies, chronic_conditions,
             emergency_contact_name, emergency_contact_phone, emergency_contact_relation
      FROM users WHERE id = ?
    `).get(share.user_id);

    // Fetch selected shared items
    const sharedItems = db.prepare('SELECT record_type, record_id FROM shared_link_items WHERE shared_link_id = ?').all(share.id);

    const visitIds = sharedItems.filter(i => i.record_type === 'visit').map(i => i.record_id);
    const prescriptionIds = sharedItems.filter(i => i.record_type === 'prescription').map(i => i.record_id);
    const reportIds = sharedItems.filter(i => i.record_type === 'report').map(i => i.record_id);
    const vitalsTypes = sharedItems.filter(i => i.record_type === 'vitals').map(i => i.record_id);

    let visits = [];
    if (visitIds.length > 0) {
      const placeholders = visitIds.map(() => '?').join(',');
      visits = db.prepare(`SELECT * FROM medical_visits WHERE id IN (${placeholders}) ORDER BY visit_date DESC`).all(...visitIds);
    }

    let prescriptions = [];
    if (prescriptionIds.length > 0) {
      const placeholders = prescriptionIds.map(() => '?').join(',');
      prescriptions = db.prepare(`SELECT * FROM prescriptions WHERE id IN (${placeholders}) ORDER BY prescription_date DESC`).all(...prescriptionIds);
    }

    let reports = [];
    if (reportIds.length > 0) {
      const placeholders = reportIds.map(() => '?').join(',');
      reports = db.prepare(`SELECT * FROM medical_reports WHERE id IN (${placeholders}) ORDER BY report_date DESC`).all(...reportIds);
    }

    let vitals = [];
    if (vitalsTypes.length > 0) {
      const placeholders = vitalsTypes.map(() => '?').join(',');
      vitals = db.prepare(`SELECT * FROM vitals WHERE user_id = ? AND vital_type IN (${placeholders}) ORDER BY recorded_at DESC LIMIT 30`).all(share.user_id, ...vitalsTypes);
    }

    res.json({
      title: share.title,
      createdAt: share.created_at,
      expiresAt: share.expires_at,
      patient,
      records: {
        visits,
        prescriptions,
        reports,
        vitals
      }
    });
  } catch (error) {
    console.error('getSharedRecordsForDoctor error:', error);
    res.status(500).json({ error: 'Failed to access shared medical records.' });
  }
};
