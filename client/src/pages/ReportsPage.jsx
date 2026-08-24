import React, { useState, useEffect } from 'react';
import {
  FlaskConical,
  Plus,
  Upload,
  Calendar,
  Trash2,
  Eye,
  X,
  FileCheck,
  Building2
} from 'lucide-react';
import { api } from '../services/api';

export default function ReportsPage({ onSelectFilePreview, isUploadModalOpenFromParent, onCloseUploadModal }) {
  const [reports, setReports] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [file, setFile] = useState(null);

  const categories = [
    'All',
    'Blood Test',
    'X-Ray',
    'MRI',
    'CT Scan',
    'Ultrasound',
    'ECG',
    'Urine Test',
    'Other'
  ];

  const [formData, setFormData] = useState({
    report_title: '',
    report_type: 'Blood Test',
    lab_name: '',
    report_date: new Date().toISOString().substring(0, 10),
    visit_id: '',
    summary: '',
    notes: ''
  });

  useEffect(() => {
    loadReports(selectedCategory);
    loadVisits();
  }, [selectedCategory]);

  useEffect(() => {
    if (isUploadModalOpenFromParent) {
      setIsModalOpen(true);
    }
  }, [isUploadModalOpenFromParent]);

  const loadReports = async (cat) => {
    try {
      setLoading(true);
      const res = await api.getReports(cat === 'All' ? null : cat);
      setReports(res.reports || []);
    } catch (err) {
      console.error('Failed to load reports:', err);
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
      report_title: '',
      report_type: 'Blood Test',
      lab_name: '',
      report_date: new Date().toISOString().substring(0, 10),
      visit_id: '',
      summary: '',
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
      data.append('report_title', formData.report_title);
      data.append('report_type', formData.report_type);
      data.append('lab_name', formData.lab_name);
      data.append('report_date', formData.report_date);
      if (formData.visit_id) data.append('visit_id', formData.visit_id);
      if (formData.summary) data.append('summary', formData.summary);
      if (formData.notes) data.append('notes', formData.notes);
      if (file) data.append('report_file', file);

      await api.uploadReport(data);
      handleCloseModal();
      loadReports(selectedCategory);
    } catch (err) {
      alert(err.message || 'Failed to upload report');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this diagnostic report from your vault?')) {
      try {
        await api.deleteReport(id);
        loadReports(selectedCategory);
      } catch (err) {
        alert('Failed to delete report');
      }
    }
  };

  const getTagClass = (type) => {
    if (type.includes('Blood')) return 'blood';
    if (type.includes('X-Ray') || type.includes('MRI') || type.includes('CT') || type.includes('Scan')) return 'imaging';
    if (type.includes('ECG') || type.includes('Echo')) return 'cardio';
    return 'general';
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Diagnostic &amp; Lab Reports</h1>
          <p className="page-subtitle">
            Store and categorize blood tests, radiology scans, pathology panels, and ECGs.
          </p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={16} />
          <span>+ Upload Report</span>
        </button>
      </div>

      {/* Category Tabs */}
      <div className="report-categories-tabbar">
        {categories.map((cat) => (
          <button
            key={cat}
            className={`category-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Loading diagnostic reports...
        </div>
      ) : reports.length === 0 ? (
        <div className="med-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <FlaskConical size={48} color="#9333ea" style={{ margin: '0 auto 1rem' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No Reports in this Category</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto 1.5rem' }}>
            Upload your blood test results, X-rays, or diagnostic scans to build an accessible laboratory archive.
          </p>
          <button className="btn btn-primary" onClick={handleOpenAdd}>
            + Upload Diagnostic Report
          </button>
        </div>
      ) : (
        <div className="reports-grid">
          {reports.map((rep) => (
            <div key={rep.id} className="report-card">
              <div className="report-card-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div className={`report-icon-tag ${getTagClass(rep.report_type)}`}>
                    <FlaskConical size={20} />
                  </div>
                  <div>
                    <div className="report-title-text">{rep.report_title}</div>
                    <span className="badge badge-purple" style={{ marginTop: '0.2rem' }}>{rep.report_type}</span>
                  </div>
                </div>
                <span className="badge badge-gray">{rep.report_date}</span>
              </div>

              {rep.lab_name && (
                <div className="report-lab-text">
                  <Building2 size={14} />
                  <span>{rep.lab_name}</span>
                </div>
              )}

              {rep.summary && (
                <div className="report-summary-box">
                  <strong>Key Findings: </strong>
                  {rep.summary}
                </div>
              )}

              {rep.notes && (
                <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <strong>Doctor Notes: </strong>{rep.notes}
                </div>
              )}

              <div className="report-card-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => rep.file_url && onSelectFilePreview(rep.file_url, rep.report_title, rep.file_type)}
                  style={{ gap: '0.35rem' }}
                >
                  <Eye size={14} />
                  <span>View Document</span>
                </button>

                <button
                  className="btn btn-secondary btn-icon-only"
                  onClick={() => handleDelete(rep.id)}
                  title="Delete Report"
                >
                  <Trash2 size={15} color="#dc2626" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <FlaskConical size={20} color="#9333ea" />
                <span>Upload Diagnostic Lab Report</span>
              </div>
              <button className="btn btn-secondary btn-icon-only" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Report Title *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Complete Blood Count (CBC), Chest X-Ray"
                    value={formData.report_title}
                    onChange={(e) => setFormData({ ...formData, report_title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Report Category / Type *</label>
                    <select
                      className="form-select"
                      value={formData.report_type}
                      onChange={(e) => setFormData({ ...formData, report_type: e.target.value })}
                    >
                      <option value="Blood Test">Blood Test</option>
                      <option value="X-Ray">X-Ray</option>
                      <option value="MRI">MRI Scan</option>
                      <option value="CT Scan">CT Scan</option>
                      <option value="Ultrasound">Ultrasound / Sonography</option>
                      <option value="ECG">ECG / Electrocardiogram</option>
                      <option value="Urine Test">Urine Analysis</option>
                      <option value="Biopsy">Biopsy / Pathology</option>
                      <option value="Other">Other Diagnostic Test</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Test Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.report_date}
                      onChange={(e) => setFormData({ ...formData, report_date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Diagnostic Laboratory / Hospital Name</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Dr. Lal PathLabs, Apollo Diagnostics"
                    value={formData.lab_name}
                    onChange={(e) => setFormData({ ...formData, lab_name: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Link to Medical Visit (Optional)</label>
                  <select
                    className="form-select"
                    value={formData.visit_id}
                    onChange={(e) => setFormData({ ...formData, visit_id: e.target.value })}
                  >
                    <option value="">-- Independent Report --</option>
                    {visits.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.visit_date} &mdash; {v.reason} ({v.doctor_name || 'Physician'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Summary / Key Findings</label>
                  <textarea
                    rows={2}
                    className="form-textarea"
                    placeholder="e.g. Hb: 15.2 g/dL, Total Cholesterol: 198 mg/dL (Normal). Vitamin D deficient."
                    value={formData.summary}
                    onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Attach Diagnostic File (Image or PDF)</label>
                  <input
                    type="file"
                    className="form-input"
                    accept="image/*,application/pdf"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                  <div className="form-helper">Supports high resolution scans and PDF documents up to 15MB.</div>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  <Upload size={16} />
                  <span>Upload &amp; Save Report</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
