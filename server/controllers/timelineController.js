import db from '../config/db.js';

export const getTimeline = (req, res) => {
  try {
    const userId = req.user.id;
    const { category, year } = req.query;

    const visits = db.prepare(`
      SELECT id, 'visit' as event_type, visit_date as event_date,
             reason as title, doctor_name as subtitle, hospital_name as badge,
             diagnosis as description, notes, created_at
      FROM medical_visits
      WHERE user_id = ?
    `).all(userId);

    const prescriptions = db.prepare(`
      SELECT id, 'prescription' as event_type, prescription_date as event_date,
             title as title, doctor_name as subtitle, 'Prescription' as badge,
             medicines_text as description, file_url, file_type, file_name, created_at
      FROM prescriptions
      WHERE user_id = ?
    `).all(userId);

    const reports = db.prepare(`
      SELECT id, 'report' as event_type, report_date as event_date,
             report_title as title, lab_name as subtitle, report_type as badge,
             summary as description, file_url, file_type, file_name, created_at
      FROM medical_reports
      WHERE user_id = ?
    `).all(userId);

    const vitals = db.prepare(`
      SELECT id, 'vital' as event_type, substr(recorded_at, 1, 10) as event_date,
             vital_type as title,
             (CASE
                WHEN vital_type = 'blood_pressure' THEN value_primary || '/' || value_secondary || ' ' || unit
                ELSE value_primary || ' ' || unit
              END) as subtitle,
             'Vital Reading' as badge,
             notes as description, NULL as file_url, NULL as file_type, NULL as file_name, recorded_at as created_at
      FROM vitals
      WHERE user_id = ?
    `).all(userId);

    let allEvents = [...visits, ...prescriptions, ...reports, ...vitals];

    if (category && category !== 'all') {
      allEvents = allEvents.filter(e => e.event_type === category);
    }

    if (year && year !== 'all') {
      allEvents = allEvents.filter(e => e.event_date && e.event_date.startsWith(year));
    }

    // Sort chronologically descending
    allEvents.sort((a, b) => {
      const dateA = new Date(a.event_date || a.created_at);
      const dateB = new Date(b.event_date || b.created_at);
      return dateB - dateA;
    });

    res.json({ timeline: allEvents });
  } catch (error) {
    console.error('getTimeline error:', error);
    res.status(500).json({ error: 'Failed to build medical timeline.' });
  }
};
