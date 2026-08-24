import React, { useState, useEffect } from 'react';
import {
  Stethoscope,
  Plus,
  Calendar,
  MapPin,
  FileText,
  FlaskConical,
  Trash2,
  Edit2,
  X,
  Upload,
  Eye,
  Pill,
  Clock
} from 'lucide-react';
import { api } from '../services/api';

export default function VisitsPage({ onSelectFilePreview, isAddModalOpenFromParent, onCloseAddModal }) {
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVisitDetail, setSelectedVisitDetail] = useState(null);
  const [editingVisit, setEditingVisit] = useState(null);
  const [rxFile, setRxFile] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    doctor_name: '',
    specialization: '',
    hospital_name: '',
    visit_date: new Date().toISOString().substring(0, 10),
    reason: '',
    diagnosis: '',
    notes: '',
    medicines_text: '',
    follow_up_date: ''
  });

  useEffect(() => {
    loadVisits();
  }, []);

  useEffect(() => {
    if (isAddModalOpenFromParent) {
      handleOpenAdd();
    }
  }, [isAddModalOpenFromParent]);

  const loadVisits = async () => {
    try {
      setLoading(true);
      const res = await api.getVisits();
      setVisits(res.visits || []);
    } catch (err) {
      console.error('Failed to load visits:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingVisit(null);
    setFormData({
      doctor_name: '',
      specialization: '',
      hospital_name: '',
      visit_date: new Date().toISOString().substring(0, 10),
      reason: '',
      diagnosis: '',
      notes: '',
      medicines_text: '',
      follow_up_date: ''
    });
    setRxFile(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (v) => {
    setEditingVisit(v);
    setFormData({
      doctor_name: v.doctor_name || '',
      specialization: v.specialization || '',
      hospital_name: v.hospital_name || '',
      visit_date: v.visit_date,
      reason: v.reason,
      diagnosis: v.diagnosis || '',
      notes: v.notes || '',
      medicines_text: '',
      follow_up_date: v.follow_up_date || ''
    });
    setRxFile(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingVisit(null);
    setRxFile(null);
    if (onCloseAddModal) onCloseAddModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingVisit) {
        await api.updateVisit(editingVisit.id, formData);
      } else {
        const payload = new FormData();
        Object.keys(formData).forEach((key) => {
          if (formData[key]) payload.append(key, formData[key]);
        });
        if (rxFile) {
          payload.append('prescription_file', rxFile);
        }
        await api.createVisit(payload);
      }
      handleCloseModal();
      loadVisits();
    } catch (err) {
      alert(err.message || 'Failed to save medical visit');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this medical consultation record?')) {
      try {
        await api.deleteVisit(id);
        loadVisits();
        if (selectedVisitDetail?.visit?.id === id) {
          setSelectedVisitDetail(null);
        }
      } catch (err) {
        alert('Failed to delete visit');
      }
    }
  };

  const handleViewDetails = async (id) => {
    try {
      const data = await api.getVisitById(id);
      setSelectedVisitDetail(data);
    } catch (err) {
      console.error('Failed to load visit detail:', err);
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor &amp; Hospital Visits</h1>
          <p className="page-subtitle">
            Log consultations, symptoms, prescriptions, and follow-up advice in one place.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} />
          <span>+ Add Doctor Visit</span>
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading your medical visits...
        </div>
      ) : visits.length === 0 ? (
        <div className="med-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Stethoscope size={44} color="var(--primary-600)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Doctor Visits Logged Yet</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Click below to record your first medical visit and attach your prescription.
          </p>
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            + Log Doctor Visit
          </button>
        </div>
      ) : (
        <div className="visits-list">
          {visits.map((v) => (
            <div key={v.id} className="visit-card">
              <div className="visit-top-meta">
                <div className="visit-doctor-line">
                  <div className="doctor-avatar-circle">
                    {v.doctor_name ? v.doctor_name.replace('Dr. ', '').charAt(0) : 'D'}
                  </div>
                  <div>
                    <span className="doctor-name-text">{v.doctor_name || 'Consulting Doctor'}</span>
                    {v.specialization && <span className="doctor-spec-text"> &bull; {v.specialization}</span>}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {v.hospital_name && (
                    <span className="hospital-tag">
                      <MapPin size={14} color="var(--text-muted)" />
                      <span>{v.hospital_name}</span>
                    </span>
                  )}
                  <span className="visit-date-badge">
                    <Calendar size={14} />
                    <span>{v.visit_date}</span>
                  </span>
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                  Chief Complaint / Reason
                </div>
                <div className="visit-reason-text">{v.reason}</div>
              </div>

              {v.diagnosis && (
                <div className="visit-diagnosis-box">
                  <strong>Diagnosis: </strong> {v.diagnosis}
                </div>
              )}

              {v.notes && (
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  <strong>Doctor's Advice: </strong> {v.notes}
                </div>
              )}

              {v.follow_up_date && (
                <div style={{ fontSize: '0.8125rem', color: 'var(--primary-700)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <Clock size={14} />
                  <span>Follow-Up Date: {v.follow_up_date}</span>
                </div>
              )}

              <div className="visit-bottom-footer">
                <div className="attached-counts">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <FileText size={15} color="#0284c7" />
                    <strong>{v.prescriptions_count}</strong> {v.prescriptions_count === 1 ? 'Prescription' : 'Prescriptions'}
                  </span>
                  {v.reports_count > 0 && (
                    <>
                      <span>&bull;</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <FlaskConical size={15} color="#9333ea" />
                        <strong>{v.reports_count}</strong> Lab Reports
                      </span>
                    </>
                  )}
                </div>

                <div className="visit-actions-btn-group">
                  <button className="btn btn-secondary btn-sm" onClick={() => handleViewDetails(v.id)}>
                    <Eye size={14} />
                    <span>View Prescriptions &amp; Details</span>
                  </button>
                  <button className="btn btn-secondary btn-icon-only" onClick={() => handleOpenEdit(v)} title="Edit Visit">
                    <Edit2 size={15} />
                  </button>
                  <button className="btn btn-secondary btn-icon-only" onClick={() => handleDelete(v.id)} title="Delete Visit">
                    <Trash2 size={15} color="#dc2626" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <Stethoscope size={20} color="var(--primary-600)" />
                <span>{editingVisit ? 'Edit Medical Visit' : 'Add New Medical Visit'}</span>
              </div>
              <button className="btn btn-secondary btn-icon-only" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Visit Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.visit_date}
                      onChange={(e) => setFormData({ ...formData, visit_date: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Doctor Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Dr. Rajiv Sharma"
                      value={formData.doctor_name}
                      onChange={(e) => setFormData({ ...formData, doctor_name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Doctor Specialization</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. General Physician, Pulmonologist"
                      value={formData.specialization}
                      onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Hospital / Clinic Name</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Apollo Hospital, City Clinic"
                      value={formData.hospital_name}
                      onChange={(e) => setFormData({ ...formData, hospital_name: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Chief Symptoms / Reason for Visit *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Dry cough, mild fever, throat irritation"
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Diagnosis</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Allergic Bronchitis, Viral Pharyngitis"
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                  />
                </div>

                {!editingVisit && (
                  <>
                    <div className="form-group">
                      <label className="form-label">Prescribed Medicines (Optional)</label>
                      <textarea
                        rows={2}
                        className="form-textarea"
                        placeholder="e.g.&#10;1. Budecort 200 Inhaler (2 puffs twice daily)&#10;2. Montair-LC (1 tab at night for 10 days)"
                        value={formData.medicines_text}
                        onChange={(e) => setFormData({ ...formData, medicines_text: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">Attach Prescription Photo or PDF (Optional)</label>
                      <input
                        type="file"
                        className="form-input"
                        accept="image/*,application/pdf"
                        onChange={(e) => setRxFile(e.target.files[0])}
                      />
                      <div className="form-helper">Upload photo of paper prescription (JPG, PNG) or PDF document.</div>
                    </div>
                  </>
                )}

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Doctor's Advice &amp; Notes</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Steam twice daily, avoid cold drinks"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Follow-up Date (Optional)</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.follow_up_date}
                      onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingVisit ? 'Save Changes' : 'Save Visit & Prescription'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Linked Items Details Modal */}
      {selectedVisitDetail && (
        <div className="modal-overlay" onClick={() => setSelectedVisitDetail(null)}>
          <div className="modal-dialog modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <Stethoscope size={20} color="var(--primary-600)" />
                <span>Visit Details &mdash; {selectedVisitDetail.visit.visit_date}</span>
              </div>
              <button className="btn btn-secondary btn-icon-only" onClick={() => setSelectedVisitDetail(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <div style={{ background: 'var(--bg-subtle)', padding: '1rem 1.25rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {selectedVisitDetail.visit.reason}
                </div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                  {selectedVisitDetail.visit.doctor_name || 'Doctor'} {selectedVisitDetail.visit.specialization ? `(${selectedVisitDetail.visit.specialization})` : ''} at {selectedVisitDetail.visit.hospital_name || 'Clinic'}
                </div>
                {selectedVisitDetail.visit.diagnosis && (
                  <div style={{ marginTop: '0.5rem', fontWeight: 600, color: 'var(--primary-700)' }}>
                    Diagnosis: {selectedVisitDetail.visit.diagnosis}
                  </div>
                )}
                {selectedVisitDetail.visit.notes && (
                  <div style={{ marginTop: '0.25rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                    Advice: {selectedVisitDetail.visit.notes}
                  </div>
                )}
              </div>

              {/* Linked Prescriptions */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <FileText size={16} color="#0284c7" />
                  <span>Prescriptions ({selectedVisitDetail.prescriptions.length})</span>
                </div>

                {selectedVisitDetail.prescriptions.length === 0 ? (
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', padding: '0.5rem 0' }}>
                    No prescription document attached to this visit.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                    {selectedVisitDetail.prescriptions.map((rx) => (
                      <div
                        key={rx.id}
                        className="med-card"
                        style={{ padding: '1rem', cursor: 'pointer', borderColor: 'var(--primary-300)' }}
                        onClick={() => rx.file_url && onSelectFilePreview(rx.file_url, rx.title, rx.file_type)}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-main)' }}>{rx.title}</div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>Date: {rx.prescription_date}</div>

                        {rx.medicines_text && (
                          <div style={{ marginTop: '0.5rem', fontSize: '0.8125rem', background: 'var(--bg-subtle)', padding: '0.5rem', borderRadius: 'var(--radius-sm)', whiteSpace: 'pre-line' }}>
                            {rx.medicines_text}
                          </div>
                        )}

                        {rx.file_url && (
                          <div style={{ marginTop: '0.75rem', fontSize: '0.8125rem', color: 'var(--primary-600)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                            <Eye size={13} />
                            <span>Click to View Full Document</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Linked Reports */}
              {selectedVisitDetail.reports.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <FlaskConical size={16} color="#9333ea" />
                    <span>Attached Lab Reports ({selectedVisitDetail.reports.length})</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '1rem' }}>
                    {selectedVisitDetail.reports.map((rep) => (
                      <div
                        key={rep.id}
                        className="med-card"
                        style={{ padding: '1rem', cursor: 'pointer' }}
                        onClick={() => rep.file_url && onSelectFilePreview(rep.file_url, rep.report_title, rep.file_type)}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{rep.report_title}</div>
                        <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{rep.report_type} &bull; {rep.report_date}</div>
                        {rep.summary && (
                          <div style={{ fontSize: '0.8125rem', marginTop: '0.4rem', color: 'var(--text-secondary)' }}>
                            {rep.summary}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelectedVisitDetail(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
