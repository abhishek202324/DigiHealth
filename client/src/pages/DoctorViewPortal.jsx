import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Stethoscope,
  FileText,
  FlaskConical,
  Activity,
  Lock,
  Calendar,
  AlertTriangle,
  Heart,
  Eye,
  Printer,
  ArrowLeft
} from 'lucide-react';
import { api } from '../services/api';

export default function DoctorViewPortal({ token, onBackToApp, onSelectFilePreview }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requiresPin, setRequiresPin] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    fetchSharedData();
  }, [token]);

  const fetchSharedData = async (pin = null) => {
    try {
      setLoading(true);
      setError('');
      setPinError('');
      const res = await api.getSharedDoctorView(token, pin);
      setData(res);
      setRequiresPin(false);
    } catch (err) {
      if (err.message?.includes('PIN') || err.message?.includes('401') || err.message?.includes('403')) {
        setRequiresPin(true);
        if (pin) setPinError('Incorrect PIN code. Please try again.');
      } else {
        setError(err.message || 'Unable to access shared medical records.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    fetchSharedData(pinInput);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="doctor-portal-wrapper" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <ShieldCheck size={48} color="var(--primary-600)" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.25rem' }}>Decrypting Patient Shared Health Records...</h2>
        </div>
      </div>
    );
  }

  if (requiresPin) {
    return (
      <div className="doctor-portal-wrapper" style={{ alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div className="med-card" style={{ maxWidth: '420px', width: '100%', textAlign: 'center', padding: '2.5rem 2rem' }}>
          <div className="brand-logo-icon" style={{ margin: '0 auto 1.25rem', width: '48px', height: '48px' }}>
            <Lock size={24} />
          </div>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>PIN Protected Medical Record</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem', marginBottom: '1.5rem' }}>
            The patient has protected this consultation file with a 4-digit security PIN.
          </p>

          {pinError && (
            <div className="alert alert-danger" style={{ textAlign: 'left' }}>
              <AlertTriangle size={16} />
              <span>{pinError}</span>
            </div>
          )}

          <form onSubmit={handlePinSubmit}>
            <div className="form-group" style={{ marginBottom: '1.25rem' }}>
              <input
                type="password"
                maxLength={6}
                className="form-input"
                placeholder="Enter Access PIN"
                style={{ textAlign: 'center', fontSize: '1.25rem', letterSpacing: '0.2em' }}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                required
                autoFocus
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Unlock Patient Records
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="doctor-portal-wrapper" style={{ alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
        <div className="med-card" style={{ maxWidth: '500px', width: '100%', textAlign: 'center', padding: '3rem 2rem' }}>
          <AlertTriangle size={48} color="#dc2626" style={{ margin: '0 auto 1rem' }} />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>Medical Link Unavailable</h2>
          <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1.5rem' }}>
            {error || 'This link has either expired or was revoked by the patient.'}
          </p>
          {onBackToApp && (
            <button className="btn btn-secondary" onClick={onBackToApp}>
              Return to DigiHealth
            </button>
          )}
        </div>
      </div>
    );
  }

  const { patient, records, title, expiresAt } = data;

  return (
    <div className="doctor-portal-wrapper">
      {/* Top Bar */}
      <header className="doctor-portal-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-logo-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="brand-name" style={{ fontSize: '1.15rem' }}>DigiHealth Doctor Portal</div>
            <div className="brand-tagline">Secure Clinical Review</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {onBackToApp && (
            <button className="btn btn-secondary btn-sm" onClick={onBackToApp}>
              <ArrowLeft size={14} />
              <span>Back to App</span>
            </button>
          )}
          <button className="btn btn-primary btn-sm" onClick={handlePrint}>
            <Printer size={14} />
            <span>Print Clinical Record</span>
          </button>
        </div>
      </header>

      {/* Body */}
      <main className="doctor-portal-body">
        {/* Patient Profile Card */}
        <div className="patient-banner-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <span className="badge badge-teal" style={{ marginBottom: '0.5rem' }}>
                Verified Patient Consultation Record
              </span>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {patient.name}
              </h1>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Purpose: <strong>{title}</strong>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div
                style={{
                  background: 'var(--primary-700)',
                  color: '#fff',
                  padding: '0.4rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  display: 'inline-block'
                }}
              >
                Blood Group: {patient.blood_group || 'O+'}
              </div>
              {expiresAt && (
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
                  Link Expiration: {expiresAt.substring(0, 16)}
                </div>
              )}
            </div>
          </div>

          <div className="patient-meta-grid">
            <div className="patient-meta-item">
              <div className="label">Date of Birth</div>
              <div className="val">{patient.dob || 'Not specified'} ({patient.gender || 'Patient'})</div>
            </div>

            <div className="patient-meta-item" style={{ borderColor: '#fecaca', background: '#fff1f2' }}>
              <div className="label" style={{ color: '#b91c1c' }}>Known Drug Allergies</div>
              <div className="val" style={{ color: '#991b1b' }}>{patient.allergies || 'No known allergies'}</div>
            </div>

            <div className="patient-meta-item">
              <div className="label">Existing Conditions</div>
              <div className="val">{patient.chronic_conditions || 'None reported'}</div>
            </div>

            <div className="patient-meta-item">
              <div className="label">Emergency Contact</div>
              <div className="val">{patient.emergency_contact_name || 'N/A'} ({patient.emergency_contact_phone || ''})</div>
            </div>
          </div>
        </div>

        {/* Selected Medical Visits */}
        {records.visits && records.visits.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Stethoscope size={22} color="var(--primary-600)" />
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Medical Visits ({records.visits.length})</h2>
            </div>

            <div className="visits-list">
              {records.visits.map((v) => (
                <div key={v.id} className="visit-card">
                  <div className="visit-top-meta">
                    <span className="doctor-name-text">Consultation: {v.doctor_name || 'Physician'}</span>
                    <span className="badge badge-teal">{v.visit_date}</span>
                  </div>
                  <div>
                    <strong>Reason for Visit: </strong> {v.reason}
                  </div>
                  {v.diagnosis && (
                    <div className="visit-diagnosis-box">
                      <strong>Diagnosis: </strong> {v.diagnosis}
                    </div>
                  )}
                  {v.notes && (
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      <strong>Advice / Clinical Notes: </strong> {v.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Prescriptions */}
        {records.prescriptions && records.prescriptions.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <FileText size={22} color="#0284c7" />
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Prescriptions ({records.prescriptions.length})</h2>
            </div>

            <div className="prescriptions-grid">
              {records.prescriptions.map((rx) => (
                <div key={rx.id} className="rx-card">
                  <div
                    className="rx-card-preview"
                    onClick={() => rx.file_url && onSelectFilePreview(rx.file_url, rx.title, rx.file_type)}
                  >
                    {rx.file_url ? (
                      <img src={rx.file_url} alt={rx.title} />
                    ) : (
                      <FileText size={42} color="#94a3b8" />
                    )}
                    <div className="rx-preview-overlay">
                      <Eye size={16} />
                      <span>View Full Document</span>
                    </div>
                  </div>
                  <div className="rx-card-body">
                    <div className="rx-title">{rx.title}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                      {rx.doctor_name} &bull; {rx.prescription_date}
                    </div>
                    {rx.medicines_text && (
                      <div className="rx-medicines-box">{rx.medicines_text}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Reports */}
        {records.reports && records.reports.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <FlaskConical size={22} color="#9333ea" />
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Diagnostic Lab Reports ({records.reports.length})</h2>
            </div>

            <div className="reports-grid">
              {records.reports.map((rep) => (
                <div key={rep.id} className="report-card">
                  <div className="report-card-top">
                    <div>
                      <div className="report-title-text">{rep.report_title}</div>
                      <span className="badge badge-purple">{rep.report_type}</span>
                    </div>
                    <span className="badge badge-gray">{rep.report_date}</span>
                  </div>
                  {rep.lab_name && (
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Lab: {rep.lab_name}</div>
                  )}
                  {rep.summary && (
                    <div className="report-summary-box">{rep.summary}</div>
                  )}
                  <div className="report-card-actions">
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => rep.file_url && onSelectFilePreview(rep.file_url, rep.report_title, rep.file_type)}
                    >
                      <Eye size={14} />
                      <span>View Report Document</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Selected Vitals Readings */}
        {records.vitals && records.vitals.length > 0 && (
          <div style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Activity size={22} color="#e11d48" />
              <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Shared Health Vitals ({records.vitals.length})</h2>
            </div>

            <div className="vitals-history-table-card">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Measurement</th>
                    <th>Observed Reading</th>
                    <th>Date &amp; Context</th>
                  </tr>
                </thead>
                <tbody>
                  {records.vitals.map((v) => (
                    <tr key={v.id}>
                      <td style={{ fontWeight: 700, textTransform: 'capitalize' }}>
                        {v.vital_type.replace('_', ' ')}
                      </td>
                      <td>
                        <strong>{v.value_primary}{v.value_secondary ? ` / ${v.value_secondary}` : ''}</strong> {v.unit}
                      </td>
                      <td>
                        {v.recorded_at.substring(0, 16)} {v.meal_context ? `(${v.meal_context})` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={16} color="var(--primary-600)" />
          <span>DigiHealth Doctor View Portal &bull; Encrypted Clinical Record Transmission</span>
        </div>
        <div>
          <span>Developed by Abhishek Kumar (abhiprajapati906@gmail.com)</span>
        </div>
      </footer>
    </div>
  );
}
