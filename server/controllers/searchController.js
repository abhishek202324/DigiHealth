import db from '../config/db.js';

export const getDashboardStats = (req, res) => {
  try {
    const userId = req.user.id;

    const visitsCount = db.prepare('SELECT COUNT(*) as count FROM medical_visits WHERE user_id = ?').get(userId).count;
    const prescriptionsCount = db.prepare('SELECT COUNT(*) as count FROM prescriptions WHERE user_id = ?').get(userId).count;
    const reportsCount = db.prepare('SELECT COUNT(*) as count FROM medical_reports WHERE user_id = ?').get(userId).count;
    const vitalsCount = db.prepare('SELECT COUNT(*) as count FROM vitals WHERE user_id = ?').get(userId).count;
    const sharedLinksCount = db.prepare('SELECT COUNT(*) as count FROM shared_links WHERE user_id = ? AND is_active = 1').get(userId).count;

    // Upcoming follow-up appointments
    const today = new Date().toISOString().substring(0, 10);
    const upcomingFollowUps = db.prepare(`
      SELECT id, doctor_name, hospital_name, specialization, reason, follow_up_date
      FROM medical_visits
      WHERE user_id = ? AND follow_up_date >= ?
      ORDER BY follow_up_date ASC
      LIMIT 5
    `).all(userId, today);

    // Recent 5 medical visits
    const recentVisits = db.prepare(`
      SELECT id, doctor_name, hospital_name, specialization, visit_date, reason, diagnosis
      FROM medical_visits
      WHERE user_id = ?
      ORDER BY visit_date DESC
      LIMIT 5
    `).all(userId);

    // Recent 4 prescriptions
    const recentPrescriptions = db.prepare(`
      SELECT id, title, doctor_name, prescription_date, file_url, file_name, medicines_text
      FROM prescriptions
      WHERE user_id = ?
      ORDER BY prescription_date DESC
      LIMIT 4
    `).all(userId);

    // Recent 4 reports
    const recentReports = db.prepare(`
      SELECT id, report_title, report_type, lab_name, report_date, file_url, summary
      FROM medical_reports
      WHERE user_id = ?
      ORDER BY report_date DESC
      LIMIT 4
    `).all(userId);

    // Latest readings for vitals
    const latestBP = db.prepare('SELECT value_primary, value_secondary, unit, recorded_at FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'blood_pressure');
    const latestPulse = db.prepare('SELECT value_primary, unit, recorded_at FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'pulse');
    const latestWeight = db.prepare('SELECT value_primary, unit, recorded_at FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'weight');
    const latestGlucose = db.prepare('SELECT value_primary, unit, meal_context, recorded_at FROM vitals WHERE user_id = ? AND vital_type = ? ORDER BY recorded_at DESC LIMIT 1').get(userId, 'glucose');

    res.json({
      counts: {
        totalRecords: visitsCount + prescriptionsCount + reportsCount,
        visits: visitsCount,
        prescriptions: prescriptionsCount,
        reports: reportsCount,
        vitals: vitalsCount,
        activeShares: sharedLinksCount
      },
      upcomingFollowUps,
      recentVisits,
      recentPrescriptions,
      recentReports,
      latestVitals: {
        blood_pressure: latestBP,
        pulse: latestPulse,
        weight: latestWeight,
        glucose: latestGlucose
      }
    });
  } catch (error) {
    console.error('getDashboardStats error:', error);
    res.status(500).json({ error: 'Failed to compile dashboard analytics.' });
  }
};

export const globalSearch = (req, res) => {
  try {
    const userId = req.user.id;
    const query = req.query.q ? req.query.q.trim() : '';

    if (!query) {
      return res.json({ visits: [], prescriptions: [], reports: [] });
    }

    const searchPattern = `%${query}%`;

    const visits = db.prepare(`
      SELECT id, 'visit' as type, visit_date as date, reason as title,
             doctor_name, hospital_name, diagnosis, notes
      FROM medical_visits
      WHERE user_id = ? AND (
        doctor_name LIKE ? OR hospital_name LIKE ? OR reason LIKE ? OR diagnosis LIKE ? OR notes LIKE ?
      )
      ORDER BY visit_date DESC
    `).all(userId, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);

    const prescriptions = db.prepare(`
      SELECT id, 'prescription' as type, prescription_date as date, title,
             doctor_name, medicines_text, notes, file_url
      FROM prescriptions
      WHERE user_id = ? AND (
        title LIKE ? OR doctor_name LIKE ? OR medicines_text LIKE ? OR notes LIKE ?
      )
      ORDER BY prescription_date DESC
    `).all(userId, searchPattern, searchPattern, searchPattern, searchPattern);

    const reports = db.prepare(`
      SELECT id, 'report' as type, report_date as date, report_title as title,
             report_type, lab_name, summary, notes, file_url
      FROM medical_reports
      WHERE user_id = ? AND (
        report_title LIKE ? OR report_type LIKE ? OR lab_name LIKE ? OR summary LIKE ? OR notes LIKE ?
      )
      ORDER BY report_date DESC
    `).all(userId, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern);

    res.json({
      query,
      resultsCount: visits.length + prescriptions.length + reports.length,
      visits,
      prescriptions,
      reports
    });
  } catch (error) {
    console.error('globalSearch error:', error);
    res.status(500).json({ error: 'Search operation failed.' });
  }
};
