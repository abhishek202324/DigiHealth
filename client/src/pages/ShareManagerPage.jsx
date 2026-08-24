import React, { useState, useEffect } from 'react';
import {
  Share2,
  Plus,
  Copy,
  Check,
  Lock,
  Clock,
  Eye,
  Trash2,
  Ban,
  ShieldCheck,
  X,
  Stethoscope,
  FileText,
  FlaskConical,
  Activity,
  ExternalLink
} from 'lucide-react';
import { api } from '../services/api';

export default function ShareManagerPage({ onOpenDoctorPortalDirectly }) {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Data sources for selective checklist
  const [visits, setVisits] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [reports, setReports] = useState([]);

  // Form State
  const [title, setTitle] = useState('');
  const [durationHours, setDurationHours] = useState('24');
  const [pinCode, setPinCode] = useState('');
  const [selectedItems, setSelectedItems] = useState([]); // [{ type: 'visit', id: '...' }]

  useEffect(() => {
    loadShareLinks();
    loadAvailableRecords();
  }, []);

  const loadShareLinks = async () => {
    try {
      setLoading(true);
      const res = await api.getSharedLinks();
      setLinks(res.links || []);
    } catch (err) {
      console.error('Failed to load share links:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadAvailableRecords = async () => {
    try {
      const [vRes, pRes, rRes] = await Promise.all([
        api.getVisits(),
        api.getPrescriptions(),
        api.getReports()
      ]);
      setVisits(vRes.visits || []);
      setPrescriptions(pRes.prescriptions || []);
      setReports(rRes.reports || []);
    } catch (err) {
      console.error('Failed to load records for sharing:', err);
    }
  };

  const handleOpenAdd = () => {
    setTitle('Doctor Consultation Share');
    setDurationHours('24');
    setPinCode('');
    // Pre-select all by default for convenience, or empty
    const initialItems = [
      ...visits.map(v => ({ type: 'visit', id: v.id })),
      ...prescriptions.map(p => ({ type: 'prescription', id: p.id })),
      ...reports.map(r => ({ type: 'report', id: r.id })),
      { type: 'vitals', id: 'blood_pressure' },
      { type: 'vitals', id: 'glucose' },
      { type: 'vitals', id: 'pulse' }
    ];
    setSelectedItems(initialItems);
    setIsModalOpen(true);
  };

  const toggleItem = (type, id) => {
    const exists = selectedItems.some(i => i.type === type && i.id === id);
    if (exists) {
      setSelectedItems(selectedItems.filter(i => !(i.type === type && i.id === id)));
    } else {
      setSelectedItems([...selectedItems, { type, id }]);
    }
  };

  const isItemSelected = (type, id) => {
    return selectedItems.some(i => i.type === type && i.id === id);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (selectedItems.length === 0) {
      alert('Please select at least one record to share with your doctor.');
      return;
    }
    try {
      await api.createShareLink({
        title,
        duration_hours: durationHours,
        pin_code: pinCode,
        items: selectedItems
      });
      setIsModalOpen(false);
      loadShareLinks();
    } catch (err) {
      alert(err.message || 'Failed to generate link');
    }
  };

  const handleRevoke = async (id) => {
    if (window.confirm('Revoke access immediately? Anyone with this link will no longer be able to view your records.')) {
      try {
        await api.revokeShareLink(id);
        loadShareLinks();
      } catch (err) {
        alert('Failed to revoke link');
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this share link record?')) {
      try {
        await api.deleteShareLink(id);
        loadShareLinks();
      } catch (err) {
        alert('Failed to delete share link');
      }
    }
  };

  const handleCopyLink = (token, linkId) => {
    const fullUrl = `${window.location.origin}/#shared/${token}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedId(linkId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Share &amp; Access Control</h1>
          <p className="page-subtitle">
            Generate secure, time-expiring links so doctors can review selected medical records without login.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} />
          <span>+ Generate New Share Link</span>
        </button>
      </div>

      {/* Security Info Banner */}
      <div className="alert alert-info" style={{ marginBottom: '2rem' }}>
        <ShieldCheck size={20} color="var(--primary-600)" />
        <div>
          <strong>You are in 100% control of your private medical data. </strong>
          Doctors can only view the exact items you select. You can set time expiration and revoke access instantly anytime.
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading shared links...
        </div>
      ) : links.length === 0 ? (
        <div className="med-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Share2 size={48} color="var(--primary-600)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Active Share Links</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Visiting a new hospital or consulting an online specialist? Create a secure temporary view link.
          </p>
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            + Generate First Share Link
          </button>
        </div>
      ) : (
        <div className="share-links-list">
          {links.map((link) => {
            const isExpired = link.expires_at && new Date() > new Date(link.expires_at.replace(' ', 'T') + 'Z');
            const isActive = link.is_active && !isExpired;

            return (
              <div key={link.id} className="share-link-card">
                <div className="share-link-header">
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                        {link.title}
                      </span>
                      {isActive ? (
                        <span className="badge badge-green">Active</span>
                      ) : (
                        <span className="badge badge-red">{isExpired ? 'Expired' : 'Revoked'}</span>
                      )}
                      {link.pin_code && (
                        <span className="badge badge-amber" title="PIN Protected">
                          <Lock size={12} /> PIN Protected
                        </span>
                      )}
                    </div>

                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span>Created: {link.created_at?.substring(0, 16)}</span>
                      <span>&bull;</span>
                      <span>Expires: {link.expires_at ? link.expires_at.substring(0, 16) : 'Never'}</span>
                      <span>&bull;</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--primary-700)', fontWeight: 600 }}>
                        <Eye size={13} />
                        <span>{link.views_count} doctor views</span>
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    {isActive && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleRevoke(link.id)}
                        title="Cut off doctor access immediately"
                      >
                        <Ban size={14} />
                        <span>Revoke Access</span>
                      </button>
                    )}

                    <button
                      className="btn btn-secondary btn-icon-only"
                      onClick={() => handleDelete(link.id)}
                      title="Delete Link"
                    >
                      <Trash2 size={14} color="#dc2626" />
                    </button>
                  </div>
                </div>

                {/* Share URL copy container */}
                <div className="share-url-box">
                  <span style={{ color: 'var(--text-muted)' }}>Share URL:</span>
                  <span style={{ flex: 1, color: 'var(--text-main)', fontWeight: 600 }}>
                    {`${window.location.origin}/#shared/${link.token}`}
                  </span>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleCopyLink(link.token, link.id)}
                  >
                    {copiedId === link.id ? (
                      <>
                        <Check size={14} color="#047857" />
                        <span style={{ color: '#047857' }}>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>

                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onOpenDoctorPortalDirectly(link.token)}
                    title="Preview Doctor View Portal"
                  >
                    <ExternalLink size={14} />
                    <span>Open Doctor Portal</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Generate Link Wizard Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <Share2 size={20} color="var(--primary-600)" />
                <span>Generate Doctor Share Link</span>
              </div>
              <button className="btn btn-secondary btn-icon-only" onClick={() => setIsModalOpen(false)}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Share Purpose / Consultation Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Chest Consultation with Dr. Sharma"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Link Expiration Time</label>
                    <select
                      className="form-select"
                      value={durationHours}
                      onChange={(e) => setDurationHours(e.target.value)}
                    >
                      <option value="1">Expires in 1 Hour</option>
                      <option value="24">Expires in 24 Hours (Recommended)</option>
                      <option value="72">Expires in 3 Days</option>
                      <option value="168">Expires in 7 Days</option>
                      <option value="0">Never Expires</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Optional 4-Digit Security PIN</label>
                    <input
                      type="password"
                      maxLength={6}
                      className="form-input"
                      placeholder="Leave blank for direct link access"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '1.5rem', marginBottom: '0.75rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-main)' }}>
                    Select Specific Records to Include:
                  </div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    Unchecked items will remain completely private and hidden from the doctor.
                  </div>
                </div>

                <div className="share-selection-grid">
                  {/* Visits Checklist */}
                  <div style={{ gridColumn: 'span 2' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary-700)', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      Medical Visits
                    </div>
                    {visits.map((v) => (
                      <div
                        key={v.id}
                        className={`share-item-checkbox-card ${isItemSelected('visit', v.id) ? 'selected' : ''}`}
                        onClick={() => toggleItem('visit', v.id)}
                        style={{ marginBottom: '0.35rem' }}
                      >
                        <input
                          type="checkbox"
                          checked={isItemSelected('visit', v.id)}
                          onChange={() => {}}
                        />
                        <div style={{ fontSize: '0.8125rem' }}>
                          <strong>{v.visit_date} &bull; {v.reason}</strong> ({v.doctor_name || 'Physician'})
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Prescriptions Checklist */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      Prescriptions
                    </div>
                    {prescriptions.map((p) => (
                      <div
                        key={p.id}
                        className={`share-item-checkbox-card ${isItemSelected('prescription', p.id) ? 'selected' : ''}`}
                        onClick={() => toggleItem('prescription', p.id)}
                        style={{ marginBottom: '0.35rem' }}
                      >
                        <input
                          type="checkbox"
                          checked={isItemSelected('prescription', p.id)}
                          onChange={() => {}}
                        />
                        <div style={{ fontSize: '0.8125rem' }}>
                          <strong>{p.title}</strong> ({p.prescription_date})
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Reports Checklist */}
                  <div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9333ea', textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      Diagnostic Reports
                    </div>
                    {reports.map((r) => (
                      <div
                        key={r.id}
                        className={`share-item-checkbox-card ${isItemSelected('report', r.id) ? 'selected' : ''}`}
                        onClick={() => toggleItem('report', r.id)}
                        style={{ marginBottom: '0.35rem' }}
                      >
                        <input
                          type="checkbox"
                          checked={isItemSelected('report', r.id)}
                          onChange={() => {}}
                        />
                        <div style={{ fontSize: '0.8125rem' }}>
                          <strong>{r.report_title}</strong> ({r.report_type})
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Share2 size={16} />
                  <span>Generate Share Link ({selectedItems.length} items)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
