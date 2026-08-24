import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Stethoscope,
  FileText,
  FlaskConical,
  Activity,
  Filter,
  Eye,
  Calendar,
  Clock
} from 'lucide-react';
import { api } from '../services/api';

export default function TimelinePage({ onSelectFilePreview }) {
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('all');
  const [selectedYear, setSelectedYear] = useState('all');

  useEffect(() => {
    loadTimeline();
  }, [category, selectedYear]);

  const loadTimeline = async () => {
    try {
      setLoading(true);
      const res = await api.getTimeline(category, selectedYear);
      setTimeline(res.timeline || []);
    } catch (err) {
      console.error('Failed to load timeline:', err);
    } finally {
      setLoading(false);
    }
  };

  const getEventIcon = (type) => {
    switch (type) {
      case 'visit':
        return <div className="timeline-event-icon-circle timeline-icon-visit"><Stethoscope size={24} /></div>;
      case 'prescription':
        return <div className="timeline-event-icon-circle timeline-icon-rx"><FileText size={24} /></div>;
      case 'report':
        return <div className="timeline-event-icon-circle timeline-icon-report"><FlaskConical size={24} /></div>;
      case 'vital':
        return <div className="timeline-event-icon-circle timeline-icon-vital"><Activity size={24} /></div>;
      default:
        return <div className="timeline-event-icon-circle"><Calendar size={24} /></div>;
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Personal Medical Timeline</h1>
          <p className="page-subtitle">
            A comprehensive, chronological stream of all your doctor visits, prescriptions, tests, and vital readings.
          </p>
        </div>

        {/* Filter Bar */}
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All Events ({timeline.length})</option>
            <option value="visit">Doctor Visits Only</option>
            <option value="prescription">Prescriptions Only</option>
            <option value="report">Lab Reports Only</option>
            <option value="vital">Vitals Logs Only</option>
          </select>

          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '120px' }}
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="all">All Years</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Constructing chronological health timeline...
        </div>
      ) : timeline.length === 0 ? (
        <div className="med-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <CalendarDays size={48} color="var(--primary-600)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Timeline Events Found</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>
            Add visits, upload prescriptions, or record health vitals to see them mapped chronologically.
          </p>
        </div>
      ) : (
        <div className="timeline-stream-container">
          {timeline.map((event) => (
            <div key={`${event.event_type}_${event.id}`} className="timeline-event-card">
              {getEventIcon(event.event_type)}

              <div className="timeline-event-body">
                <div className="timeline-event-header">
                  <div className="timeline-event-title">{event.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="badge badge-teal">{event.badge}</span>
                    <span className="timeline-event-date">{event.event_date}</span>
                  </div>
                </div>

                {event.subtitle && (
                  <div className="timeline-event-subtitle">
                    {event.subtitle}
                  </div>
                )}

                {event.description && (
                  <div className="timeline-event-desc">
                    {event.description}
                  </div>
                )}

                {event.file_url && (
                  <div style={{ marginTop: '0.75rem' }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onSelectFilePreview(event.file_url, event.title, event.file_type)}
                      style={{ gap: '0.35rem' }}
                    >
                      <Eye size={14} />
                      <span>View Attached Document</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
