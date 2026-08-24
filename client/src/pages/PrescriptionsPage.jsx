import React, { useState, useEffect } from 'react';
import {
  FileText,
  Plus,
  Upload,
  Calendar,
  Trash2,
  Eye,
  X,
  Stethoscope,
  Pill
} from 'lucide-react';
import { api } from '../services/api';

export default function PrescriptionsPage({ onSelectFilePreview, isUploadModalOpenFromParent, onCloseUploadModal }) {
  const [prescriptions, setPrescriptions] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [file, setFile] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    doctor_name: '',
    prescription_date: new Date().toISOString().substring(0, 10),
    visit_id: '',
    medicines_text: '',
    notes: ''
  });

  useEffect(() => {
    loadPrescriptions();
    loadVisits();
  }, []);

  useEffect(() => {
    if (isUploadModalOpenFromParent) {
      setIsModalOpen(true);
    }
  }, [isUploadModalOpenFromParent]);

  const loadPrescriptions = async () => {
    try {
      setLoading(true);
      const res = await api.getPrescriptions();
      setPrescriptions(res.prescriptions || []);
    } catch (err) {
      console.error('Failed to load prescriptions:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadVisits = async () => {
    try {
      const res = await api.getVisits();
      setVisits(res.visits || []);
    } catch (err) {
      console.error('Failed to load visits:', err);
    }
  };

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      doctor_name: '',
      prescription_date: new Date().toISOString().substring(0, 10),
      visit_id: '',
      medicines_text: '',
      notes: ''
    });
    setFile(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setFile(null);
    if (onCloseUploadModal) onCloseUploadModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('doctor_name', formData.doctor_name);
      data.append('prescription_date', formData.prescription_date);
      if (formData.visit_id) data.append('visit_id', formData.visit_id);
      if (formData.medicines_text) data.append('medicines_text', formData.medicines_text);
      if (formData.notes) data.append('notes', formData.notes);
      if (file) data.append('prescription_file', file);

      await api.uploadPrescription(data);
      handleCloseModal();
      loadPrescriptions();
    } catch (err) {
      alert(err.message || 'Failed to upload prescription');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this prescription document from your health vault?')) {
      try {
        await api.deletePrescription(id);
        loadPrescriptions();
      } catch (err) {
        alert('Failed to delete prescription');
      }
    }
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Prescriptions Vault</h1>
          <p className="page-subtitle">
            Securely store doctor prescriptions, medication instructions, and dosage regimens.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} />
          <span>+ Upload Prescription</span>
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading prescriptions...
        </div>
      ) : prescriptions.length === 0 ? (
        <div className="med-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FileText size={48} color="var(--primary-600)" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Prescriptions Uploaded</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Take a photo of your paper prescription or upload a PDF to keep it permanently organized.
          </p>
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            + Upload Prescription
          </button>
        </div>
      ) : (
        <div className="prescriptions-grid">
          {prescriptions.map((rx) => (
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
                  <Eye size={18} />
                  <span>Preview Full Document</span>
                </div>
              </div>

              <div className="rx-card-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div className="rx-title">{rx.title}</div>
                  <span className="badge badge-teal">{rx.prescription_date}</span>
                </div>

                <div className="rx-doctor">
                  <Stethoscope size={14} color="var(--primary-600)" />
                  <span>{rx.doctor_name || 'Prescribing Physician'}</span>
                  {rx.hospital_name && <span>&bull; {rx.hospital_name}</span>}
                </div>

                {rx.medicines_text && (
                  <div>
                    <div style={{ fontSize: '0.6875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Pill size={12} color="#0284c7" />
                      <span>Prescribed Medicines</span>
                    </div>
                    <div className="rx-medicines-box">{rx.medicines_text}</div>
                  </div>
                )}

                {rx.notes && (
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                    <strong>Notes: </strong>{rx.notes}
                  </div>
                )}
              </div>

              <div className="rx-card-footer">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => rx.file_url && onSelectFilePreview(rx.file_url, rx.title, rx.file_type)}
                  style={{ gap: '0.35rem' }}
                >
                  <Eye size={14} />
                  <span>View</span>
                </button>

                <button
                  className="btn btn-secondary btn-icon-only"
                  onClick={() => handleDelete(rx.id)}
                  title="Delete Prescription"
                >
                  <Trash2 size={15} color="#dc2626" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Prescription Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <FileText size={20} color="var(--primary-600)" />
                <span>Upload Medical Prescription</span>
              </div>
              <button className="btn btn-secondary btn-icon-only" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Prescription Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Antibiotic Course, Allergy Treatment"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Prescribing Doctor</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="e.g. Dr. Rajiv Sharma"
                      value={formData.doctor_name}
                      onChange={(e) => setFormData({ ...formData, doctor_name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date of Prescription *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.prescription_date}
                      onChange={(e) => setFormData({ ...formData, prescription_date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Link to Medical Visit (Optional)</label>
                  <select
                    className="form-select"
                    value={formData.visit_id}
                    onChange={(e) => setFormData({ ...formData, visit_id: e.target.value })}
                  >
                    <option value="">-- Independent Prescription --</option>
                    {visits.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.visit_date} &mdash; {v.reason} ({v.doctor_name || 'Physician'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Prescribed Medicines / Dosage Instructions</label>
                  <textarea
                    rows={3}
                    className="form-textarea"
                    placeholder="e.g.&#10;1. Paracetamol 650mg (1 tab twice daily)&#10;2. Vitamin C (1 daily)"
                    value={formData.medicines_text}
                    onChange={(e) => setFormData({ ...formData, medicines_text: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Attach Prescription Image / PDF Document</label>
                  <input
                    type="file"
                    className="form-input"
                    accept="image/*,application/pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                  <div className="form-helper">Supports JPG, PNG, WEBP, and PDF documents up to 15MB.</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes / Instructions</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Take after meals, 10 days course"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Upload size={16} />
                  <span>Upload &amp; Save Prescription</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
