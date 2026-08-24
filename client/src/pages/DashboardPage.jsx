import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  FileText,
  FlaskConical,
  Activity,
  Calendar,
  Share2,
  Plus,
  ArrowRight,
  MapPin,
  Clock,
  Heart
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage({ onNavigate, onOpenActionModal, onSelectFilePreview }) {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const data = await api.getDashboardStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !stats) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
        <div style={{ color: 'var(--primary-600)', fontWeight: 600 }}>Loading health dashboard...</div>
      </div>
    );
  }

  const { counts, upcomingFollowUps, recentVisits, recentPrescriptions, recentReports, latestVitals } = stats;

  return (
    <div className="page-container">
      {/* Welcome Banner */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0] || 'Abhishek'}</h1>
          <p className="page-subtitle">
            Here is your health overview, recent medical visits, and latest vitals.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-primary" onClick={() => onOpenActionModal('add_visit')}>
            <Plus size={16} />
            <span>+ Add Doctor Visit</span>
          </button>
          <button className="btn btn-secondary" onClick={() => onNavigate('share')}>
            <Share2 size={16} />
            <span>Share with Doctor</span>
          </button>
        </div>
      </div>

      {/* Upcoming Follow-up Reminder */}
      {upcomingFollowUps && upcomingFollowUps.length > 0 && (
        <div className="reminder-card">
          <div className="reminder-icon">
            <Calendar size={18} />
          </div>
          <div style={{ flex: 1 }}>
            <div className="reminder-title">Upcoming Follow-Up Scheduled</div>
            <div className="reminder-details">
              <strong>{upcomingFollowUps[0].doctor_name}</strong> at {upcomingFollowUps[0].hospital_name} on{' '}
              <strong>{upcomingFollowUps[0].follow_up_date}</strong> &mdash; <em>"{upcomingFollowUps[0].reason}"</em>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('visits')}>
            View Details
          </button>
        </div>
      )}

      {/* Quick Metrics */}
      <div className="metrics-grid">
        <div className="metric-card" onClick={() => onNavigate('visits')}>
          <div className="metric-icon-box metric-icon-teal">
            <Stethoscope size={22} />
          </div>
          <div>
            <div className="metric-value">{counts.visits}</div>
            <div className="metric-label">Doctor Visits Logged</div>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigate('visits')}>
          <div className="metric-icon-box metric-icon-blue">
            <FileText size={22} />
          </div>
          <div>
            <div className="metric-value">{counts.prescriptions}</div>
            <div className="metric-label">Prescriptions Stored</div>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigate('reports')}>
          <div className="metric-icon-box metric-icon-purple">
            <FlaskConical size={22} />
          </div>
          <div>
            <div className="metric-value">{counts.reports}</div>
            <div className="metric-label">Lab Reports Uploaded</div>
          </div>
        </div>

        <div className="metric-card" onClick={() => onNavigate('vitals')}>
          <div className="metric-icon-box metric-icon-amber">
            <Activity size={22} />
          </div>
          <div>
            <div className="metric-value">{counts.vitals}</div>
            <div className="metric-label">Health Vital Entries</div>
          </div>
        </div>
      </div>

      {/* Main Content: 2-Column Grid */}
      <div className="dashboard-grid">
        {/* Left Column: Recent Doctor Visits */}
        <div>
          <div className="med-card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-card-header">
              <div className="section-card-title">
                <Stethoscope size={18} color="var(--primary-600)" />
                <span>Recent Doctor Visits</span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('visits')}>
                <span>View All ({counts.visits})</span>
                <ArrowRight size={14} />
              </button>
            </div>

            {recentVisits.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
                No doctor visits recorded yet. Click "+ Add Doctor Visit" to record one.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                {recentVisits.map((v) => (
                  <div
                    key={v.id}
                    className="visit-card"
                    style={{ padding: '1rem 1.25rem', cursor: 'pointer' }}
                    onClick={() => onNavigate('visits')}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.95rem' }}>
                        {v.reason}
                      </div>
                      <span className="badge badge-teal">{v.visit_date}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      <span style={{ fontWeight: 600, color: 'var(--primary-700)' }}>{v.doctor_name || 'Doctor'}</span>
                      {v.specialization && <span>&bull; {v.specialization}</span>}
                      {v.hospital_name && <span>&bull; {v.hospital_name}</span>}
                    </div>

                    {v.diagnosis && (
                      <div className="visit-diagnosis-box" style={{ padding: '0.35rem 0.65rem', fontSize: '0.8125rem' }}>
                        <strong>Diagnosis:</strong> {v.diagnosis}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Diagnostic Reports Strip */}
          <div className="med-card">
            <div className="section-card-header">
              <div className="section-card-title">
                <FlaskConical size={18} color="#9333ea" />
                <span>Recent Diagnostic Reports</span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('reports')}>
                <span>View All ({counts.reports})</span>
                <ArrowRight size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {recentReports.map((rep) => (
                <div
                  key={rep.id}
                  className="med-card"
                  style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => rep.file_url && onSelectFilePreview(rep.file_url, rep.report_title, rep.file_type)}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-main)' }}>
                      {rep.report_title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {rep.lab_name} &bull; {rep.report_date}
                    </div>
                  </div>
                  <span className="badge badge-purple">{rep.report_type}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Vitals Summary Box & Quick Links */}
        <div>
          {/* Vitals Summary Card */}
          <div className="med-card" style={{ marginBottom: '1.5rem' }}>
            <div className="section-card-header">
              <div className="section-card-title">
                <Activity size={18} color="#e11d48" />
                <span>Latest Health Vitals</span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('vitals')}>
                Tracker
              </button>
            </div>

            <div className="vitals-glance-grid">
              {/* BP */}
              <div className="vital-glance-box">
                <span className="vital-name">Blood Pressure</span>
                <div className="vital-number">
                  {latestVitals.blood_pressure ? (
                    `${latestVitals.blood_pressure.value_primary}/${latestVitals.blood_pressure.value_secondary}`
                  ) : (
                    '120/80'
                  )}
                  <span className="vital-unit">mmHg</span>
                </div>
                <span className="vital-status" style={{ color: '#047857' }}>Normal</span>
              </div>

              {/* Pulse */}
              <div className="vital-glance-box">
                <span className="vital-name">Heart Rate</span>
                <div className="vital-number">
                  {latestVitals.pulse ? latestVitals.pulse.value_primary : '72'}
                  <span className="vital-unit">BPM</span>
                </div>
                <span className="vital-status" style={{ color: '#047857' }}>Optimal</span>
              </div>

              {/* Weight */}
              <div className="vital-glance-box">
                <span className="vital-name">Weight</span>
                <div className="vital-number">
                  {latestVitals.weight ? latestVitals.weight.value_primary : '69.5'}
                  <span className="vital-unit">kg</span>
                </div>
                <span className="vital-status" style={{ color: '#0284c7' }}>Tracked</span>
              </div>

              {/* Glucose */}
              <div className="vital-glance-box">
                <span className="vital-name">Blood Sugar</span>
                <div className="vital-number">
                  {latestVitals.glucose ? latestVitals.glucose.value_primary : '92'}
                  <span className="vital-unit">mg/dL</span>
                </div>
                <span className="vital-status" style={{ color: '#047857' }}>Fasting</span>
              </div>
            </div>

            <button
              className="btn btn-outline-primary btn-sm"
              style={{ width: '100%', marginTop: '1rem' }}
              onClick={() => onOpenActionModal('record_vital')}
            >
              + Log New Health Vital
            </button>
          </div>

          {/* Doctor Share Card Shortcut */}
          <div className="med-card" style={{ background: 'linear-gradient(135deg, #f0fdfa, #ffffff)', border: '1px solid #ccfbf1' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <Share2 size={18} color="var(--primary-600)" />
              <strong style={{ color: 'var(--primary-900)' }}>Share with Doctor</strong>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: '1.5' }}>
              Visiting a new doctor? Generate an expiring link so they can view your previous visits and reports on their phone.
            </p>
            <button className="btn btn-primary btn-sm" style={{ width: '100%' }} onClick={() => onNavigate('share')}>
              Create Doctor Share Link
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
