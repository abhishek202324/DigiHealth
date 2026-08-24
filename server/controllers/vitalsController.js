import db from '../config/db.js';
import { nanoid } from 'nanoid';

export const getVitals = (req, res) => {
  try {
    const userId = req.user.id;
    const { type, limit = 50 } = req.query;

    let query = 'SELECT * FROM vitals WHERE user_id = ?';
    const params = [userId];

    if (type && type !== 'all') {
      query += ' AND vital_type = ?';
      params.push(type);
    }

    query += ' ORDER BY recorded_at DESC LIMIT ?';
    params.push(Number(limit));

    const vitals = db.prepare(query).all(...params);

    // Group latest vitals by category for quick summary display
    const latestVitals = {
      blood_pressure: db.prepare('SELECT * FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'blood_pressure'),
      pulse: db.prepare('SELECT * FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'pulse'),
      weight: db.prepare('SELECT * FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'weight'),
      glucose: db.prepare('SELECT * FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'glucose'),
      spo2: db.prepare('SELECT * FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'spo2'),
      temperature: db.prepare('SELECT * FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'temperature'),
    };

    res.json({ vitals, latestVitals });
  } catch (error) {
    console.error('getVitals error:', error);
    res.status(500).json({ error: 'Failed to retrieve health vitals.' });
  }
};

export const getVitalsHistory = (req, res) => {
  try {
    const userId = req.user.id;
    const { type } = req.params;

    const history = db.prepare(`
      SELECT * FROM vitals
      WHERE user_id = ? AND vital_type = ?
      ORDER BY recorded_at ASC
    `).all(userId, type);

    res.json({ history });
  } catch (error) {
    console.error('getVitalsHistory error:', error);
    res.status(500).json({ error: 'Failed to retrieve vitals history.' });
  }
};

export const createVital = (req, res) => {
  try {
    const userId = req.user.id;
    const { vital_type, value_primary, value_secondary, unit, meal_context, recorded_at, notes } = req.body;

    if (!vital_type || value_primary === undefined || value_primary === null) {
      return res.status(400).json({ error: 'Vital type and primary measurement value are required.' });
    }

    let defaultUnit = unit;
    if (!defaultUnit) {
      switch (vital_type) {
        case 'blood_pressure': defaultUnit = 'mmHg'; break;
        case 'pulse': defaultUnit = 'BPM'; break;
        case 'weight': defaultUnit = 'kg'; break;
        case 'glucose': defaultUnit = 'mg/dL'; break;
        case 'spo2': defaultUnit = '%'; break;
        case 'temperature': defaultUnit = '°F'; break;
        default: defaultUnit = '';
      }
    }

    const id = `vit_${nanoid(10)}`;
    const timestamp = recorded_at || new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.prepare(`
      INSERT INTO vitals (
        id, user_id, vital_type, value_primary, value_secondary, unit, meal_context, recorded_at, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, userId, vital_type, Number(value_primary),
      value_secondary !== undefined && value_secondary !== null && value_secondary !== '' ? Number(value_secondary) : null,
      defaultUnit, meal_context || null, timestamp, notes || null
    );

    const newVital = db.prepare('SELECT * FROM vitals WHERE id = ?').get(id);

    res.status(201).json({ message: 'Health vital recorded successfully.', vital: newVital });
  } catch (error) {
    console.error('createVital error:', error);
    res.status(500).json({ error: 'Failed to record vital.' });
  }
};

export const deleteVital = (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = db.prepare('DELETE FROM vitals WHERE id = ? AND user_id = ?').run(id, userId);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Vital record not found.' });
    }

    res.json({ message: 'Vital record deleted.' });
  } catch (error) {
    console.error('deleteVital error:', error);
    res.status(500).json({ error: 'Failed to delete vital record.' });
  }
};
