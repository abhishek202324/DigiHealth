import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Stethoscope, FileText, FlaskConical, Calendar, ArrowRight } from 'lucide-react';
import { api } from '../services/api';

export default function GlobalSearchModal({ isOpen, onClose, onSelectRecord }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ visits: [], prescriptions: [], reports: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults({ visits: [], prescriptions: [], reports: [] });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ visits: [], prescriptions: [], reports: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.search(query);
        setResults(res);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const totalResults = results.visits.length + results.prescriptions.length + results.reports.length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()} style={{ overflow: 'hidden' }}>
        <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Search size={20} color="var(--primary-600)" />
          <input
            ref={inputRef}
            type="text"
            className="form-input"
            style={{ border: 'none', fontSize: '1.125rem', padding: '0.25rem 0', boxShadow: 'none' }}
            placeholder="Search doctors, hospitals, diagnosis, medicines, tests..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="btn btn-secondary btn-icon-only" onClick={() => setQuery('')} style={{ border: 'none' }}>
              <X size={16} />
            </button>
          )}
        </div>

        <div style={{ maxHeight: '60vh', overflowY: 'auto', padding: '1.25rem' }}>
          {loading && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              Searching your medical vault...
            </div>
          )}

          {!loading && query && totalResults === 0 && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
              No medical records found matching "{query}".
            </div>
          )}

          {!loading && !query && (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Type a doctor's name, symptom, prescribed drug, or hospital name to instantly find records.
            </div>
          )}

          {/* Visits */}
          {results.visits.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Stethoscope size={14} color="var(--primary-600)" />
                <span>Medical Visits ({results.visits.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {results.visits.map((v) => (
                  <div
                    key={v.id}
                    className="med-card"
                    style={{ padding: '0.875rem', cursor: 'pointer' }}
                    onClick={() => {
                      onSelectRecord('visits', v.id);
                      onClose();
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{v.title}</div>
                      <span className="badge badge-teal">{v.date}</span>
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                      {v.doctor_name} &bull; {v.hospital_name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Prescriptions */}
          {results.prescriptions.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FileText size={14} color="var(--primary-600)" />
                <span>Prescriptions ({results.prescriptions.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {results.prescriptions.map((p) => (
                  <div
                    key={p.id}
                    className="med-card"
                    style={{ padding: '0.875rem', cursor: 'pointer' }}
                    onClick={() => {
                      onSelectRecord('prescriptions', p.id);
                      onClose();
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{p.title}</div>
                      <span className="badge badge-blue">{p.date}</span>
                    </div>
                    {p.doctor_name && (
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        By {p.doctor_name}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reports */}
          {results.reports.length > 0 && (
            <div>
              <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <FlaskConical size={14} color="var(--primary-600)" />
                <span>Diagnostic Reports ({results.reports.length})</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {results.reports.map((r) => (
                  <div
                    key={r.id}
                    className="med-card"
                    style={{ padding: '0.875rem', cursor: 'pointer' }}
                    onClick={() => {
                      onSelectRecord('reports', r.id);
                      onClose();
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontWeight: 700, color: 'var(--text-main)' }}>{r.title}</div>
                      <span className="badge badge-purple">{r.report_type} &bull; {r.date}</span>
                    </div>
                    {r.lab_name && (
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        Lab: {r.lab_name}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
