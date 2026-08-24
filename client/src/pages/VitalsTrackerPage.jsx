import React, { useState, useEffect } from 'react';
import {
  Activity,
  Plus,
  Heart,
  Scale,
  Droplet,
  Thermometer,
  Wind,
  Trash2,
  X,
  Info,
  TrendingUp,
  Clock
} from 'lucide-react';
import { api } from '../services/api';

export default function VitalsTrackerPage({ isAddModalOpenFromParent, onCloseAddModal }) {
  const [selectedType, setSelectedType] = useState('blood_pressure');
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [latestSummary, setLatestSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState(null);

  const vitalTypes = [
    { id: 'blood_pressure', label: 'Blood Pressure', unit: 'mmHg', icon: Heart, color: '#e11d48' },
    { id: 'pulse', label: 'Heart Pulse', unit: 'BPM', icon: Activity, color: '#0d9488' },
    { id: 'weight', label: 'Body Weight', unit: 'kg', icon: Scale, color: '#0284c7' },
    { id: 'glucose', label: 'Blood Glucose', unit: 'mg/dL', icon: Droplet, color: '#d97706' },
    { id: 'spo2', label: 'Oxygen (SpO2)', unit: '%', icon: Wind, color: '#059669' },
    { id: 'temperature', label: 'Temperature', unit: '°F', icon: Thermometer, color: '#7c3aed' },
  ];

  const [formData, setFormData] = useState({
    vital_type: 'blood_pressure',
    value_primary: '',
    value_secondary: '',
    unit: 'mmHg',
    meal_context: 'fasting',
    recorded_at: new Date().toISOString().substring(0, 16).replace('T', ' '),
    notes: ''
  });

  useEffect(() => {
    loadHistory(selectedType);
  }, [selectedType]);

  useEffect(() => {
    if (isAddModalOpenFromParent) {
      handleOpenAdd(selectedType);
    }
  }, [isAddModalOpenFromParent]);

  const loadHistory = async (type) => {
    try {
      setLoading(true);
      const res = await api.getVitalsHistory(type);
      setVitalsHistory(res.history || []);

      const allVitalsRes = await api.getVitals();
      setLatestSummary(allVitalsRes.latestVitals || {});
    } catch (err) {
      console.error('Failed to load vitals:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = (typeToOpen = selectedType) => {
    const currentMeta = vitalTypes.find(v => v.id === typeToOpen) || vitalTypes[0];
    setFormData({
      vital_type: typeToOpen,
      value_primary: '',
      value_secondary: '',
      unit: currentMeta.unit,
      meal_context: 'fasting',
      recorded_at: new Date().toISOString().substring(0, 16).replace('T', ' '),
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (onCloseAddModal) onCloseAddModal();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.createVital(formData);
      handleCloseModal();
      loadHistory(selectedType);
    } catch (err) {
      alert(err.message || 'Failed to record vital');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete this vital reading?')) {
      try {
        await api.deleteVital(id);
        loadHistory(selectedType);
      } catch (err) {
        alert('Failed to delete');
      }
    }
  };

  // Helper for status tag
  const getStatusBadge = (vital) => {
    if (vital.vital_type === 'blood_pressure') {
      const sys = vital.value_primary;
      const dia = vital.value_secondary;
      if (sys < 120 && dia < 80) return <span className="range-indicator range-normal">Normal (Optimal)</span>;
      if (sys <= 129 && dia < 80) return <span className="range-indicator range-elevated">Elevated</span>;
      if (sys >= 130 || dia >= 80) return <span className="range-indicator range-high">Stage 1 / 2 Hypertension</span>;
    }
    if (vital.vital_type === 'pulse') {
      if (vital.value_primary >= 60 && vital.value_primary <= 100) return <span className="range-indicator range-normal">Normal Rhythm</span>;
      if (vital.value_primary > 100) return <span className="range-indicator range-high">Elevated (Tachycardia)</span>;
      return <span className="range-indicator range-elevated">Low (Bradycardia)</span>;
    }
    if (vital.vital_type === 'glucose') {
      if (vital.meal_context === 'fasting') {
        if (vital.value_primary <= 99) return <span className="range-indicator range-normal">Normal Fasting</span>;
        if (vital.value_primary <= 125) return <span className="range-indicator range-elevated">Prediabetic</span>;
        return <span className="range-indicator range-high">Elevated</span>;
      }
    }
    if (vital.vital_type === 'spo2') {
      if (vital.value_primary >= 95) return <span className="range-indicator range-normal">Healthy (&gt;=95%)</span>;
      return <span className="range-indicator range-high">Low Oxygen</span>;
    }
    return <span className="range-indicator range-normal">Recorded</span>;
  };

  // Render SVG Line Chart
  const renderChart = () => {
    if (vitalsHistory.length < 2) {
      return (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
          Record at least 2 readings to visualize dynamic trend graph.
        </div>
      );
    }

    const svgWidth = 800;
    const svgHeight = 240;
    const padX = 60;
    const padY = 40;

    const values = vitalsHistory.map(v => v.value_primary);
    const minVal = Math.min(...values) * 0.9;
    const maxVal = Math.max(...values) * 1.1;

    const scaleX = (idx) => padX + (idx / (vitalsHistory.length - 1)) * (svgWidth - padX * 2);
    const scaleY = (val) => svgHeight - padY - ((val - minVal) / (maxVal - minVal || 1)) * (svgHeight - padY * 2);

    const points = vitalsHistory.map((v, i) => `${scaleX(i)},${scaleY(v.value_primary)}`).join(' ');

    return (
      <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="interactive-chart-svg">
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary-500)" stopOpacity="0.3" />
            <stop offset="100%" stopColor="var(--primary-500)" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1={padX} y1={padY} x2={svgWidth - padX} y2={padY} stroke="#e2e8f0" strokeDasharray="3" />
        <line x1={padX} y1={svgHeight / 2} x2={svgWidth - padX} y2={svgHeight / 2} stroke="#e2e8f0" strokeDasharray="3" />
        <line x1={padX} y1={svgHeight - padY} x2={svgWidth - padX} y2={svgHeight - padY} stroke="#cbd5e1" strokeWidth="1.5" />

        {/* Area fill */}
        <polygon
          points={`${scaleX(0)},${svgHeight - padY} ${points} ${scaleX(vitalsHistory.length - 1)},${svgHeight - padY}`}
          fill="url(#chartGradient)"
        />

        {/* Line */}
        <polyline
          points={points}
          fill="none"
          stroke="var(--primary-600)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points */}
        {vitalsHistory.map((v, idx) => {
          const cx = scaleX(idx);
          const cy = scaleY(v.value_primary);
          return (
            <g key={v.id}>
              <circle
                cx={cx}
                cy={cy}
                r="5"
                fill="#ffffff"
                stroke="var(--primary-700)"
                strokeWidth="2.5"
                style={{ cursor: 'pointer', transition: 'r 150ms' }}
                onMouseEnter={() => setActiveTooltip({ ...v, x: cx, y: cy })}
                onMouseLeave={() => setActiveTooltip(null)}
              />
              <text
                x={cx}
                y={svgHeight - 12}
                fontSize="11"
                fill="#64748b"
                textAnchor="middle"
                fontFamily="sans-serif"
              >
                {v.recorded_at.substring(5, 10)}
              </text>
            </g>
          );
        })}

        {/* Active Tooltip */}
        {activeTooltip && (
          <g transform={`translate(${activeTooltip.x}, ${Math.max(25, activeTooltip.y - 45)})`}>
            <rect x="-60" y="0" width="120" height="36" rx="6" fill="#0f172a" opacity="0.9" />
            <text x="0" y="16" fill="#ffffff" fontSize="12" fontWeight="700" textAnchor="middle">
              {activeTooltip.value_primary} {activeTooltip.unit}
              {activeTooltip.value_secondary ? ` / ${activeTooltip.value_secondary}` : ''}
            </text>
            <text x="0" y="30" fill="#94a3b8" fontSize="9" textAnchor="middle">
              {activeTooltip.recorded_at.substring(0, 16)}
            </text>
          </g>
        )}
      </svg>
    );
  };

  const currentMeta = vitalTypes.find(v => v.id === selectedType) || vitalTypes[0];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Health Vitals &amp; Biometrics Tracker</h1>
          <p className="page-subtitle">
            Record, monitor, and visualize long-term trends for blood pressure, glucose, and heart metrics.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenAdd(selectedType)}>
          <Plus size={16} />
          <span>+ Log Reading</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="vitals-tab-selector">
        {vitalTypes.map((vt) => {
          const Icon = vt.icon;
          const isActive = selectedType === vt.id;
          return (
            <button
              key={vt.id}
              className={`vital-tab-pill ${isActive ? 'active' : ''}`}
              onClick={() => setSelectedType(vt.id)}
            >
              <Icon size={16} color={isActive ? '#fff' : vt.color} />
              <span>{vt.label}</span>
            </button>
          );
        })}
      </div>

      {/* Chart Card */}
      <div className="chart-container-card">
        <div className="chart-header">
          <div className="chart-title-group">
            <div className="chart-main-title">{currentMeta.label} Historical Trend</div>
            <div className="chart-subtitle">
              Measured in {currentMeta.unit} &bull; Showing all recorded entries over time
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="badge badge-teal">
              <TrendingUp size={14} />
              <span>{vitalsHistory.length} data points</span>
            </span>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            Loading trends...
          </div>
        ) : (
          renderChart()
        )}
      </div>

      {/* Historical Data Table */}
      <div className="vitals-history-table-card">
        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Recorded Logs</h3>
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>Latest readings shown first</span>
        </div>

        <table className="custom-table">
          <thead>
            <tr>
              <th>Date &amp; Time</th>
              <th>Measured Value</th>
              <th>Clinical Status</th>
              <th>Context / Notes</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {vitalsHistory.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                  No readings recorded for {currentMeta.label} yet.
                </td>
              </tr>
            ) : (
              [...vitalsHistory].reverse().map((v) => (
                <tr key={v.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{v.recorded_at.substring(0, 10)}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{v.recorded_at.substring(11, 16)}</div>
                  </td>
                  <td>
                    <strong style={{ fontSize: '1rem', color: 'var(--text-main)' }}>
                      {v.value_primary}
                      {v.value_secondary ? ` / ${v.value_secondary}` : ''}
                    </strong>{' '}
                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{v.unit}</span>
                  </td>
                  <td>{getStatusBadge(v)}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>
                    {v.meal_context && <span className="badge badge-gray" style={{ marginRight: '0.5rem' }}>{v.meal_context}</span>}
                    {v.notes || '—'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      className="btn btn-secondary btn-icon-only"
                      onClick={() => handleDelete(v.id)}
                      title="Delete Reading"
                    >
                      <Trash2 size={14} color="#dc2626" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Log Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <Activity size={20} color="var(--primary-600)" />
                <span>Log Health Vital Reading</span>
              </div>
              <button className="btn btn-secondary btn-icon-only" onClick={handleCloseModal}>
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Vital Type *</label>
                  <select
                    className="form-select"
                    value={formData.vital_type}
                    onChange={(e) => {
                      const newType = e.target.value;
                      const meta = vitalTypes.find(v => v.id === newType);
                      setFormData({
                        ...formData,
                        vital_type: newType,
                        unit: meta ? meta.unit : ''
                      });
                    }}
                  >
                    {vitalTypes.map((vt) => (
                      <option key={vt.id} value={vt.id}>{vt.label} ({vt.unit})</option>
                    ))}
                  </select>
                </div>

                {formData.vital_type === 'blood_pressure' ? (
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Systolic (Top) *</label>
                      <input
                        type="number"
                        step="any"
                        className="form-input"
                        placeholder="e.g. 120"
                        value={formData.value_primary}
                        onChange={(e) => setFormData({ ...formData, value_primary: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Diastolic (Bottom) *</label>
                      <input
                        type="number"
                        step="any"
                        className="form-input"
                        placeholder="e.g. 80"
                        value={formData.value_secondary}
                        onChange={(e) => setFormData({ ...formData, value_secondary: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                ) : (
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Measurement Value *</label>
                      <input
                        type="number"
                        step="any"
                        className="form-input"
                        placeholder={`e.g. ${formData.vital_type === 'pulse' ? '72' : formData.vital_type === 'weight' ? '70.5' : '95'}`}
                        value={formData.value_primary}
                        onChange={(e) => setFormData({ ...formData, value_primary: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Unit</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.unit}
                        onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                )}

                {formData.vital_type === 'glucose' && (
                  <div className="form-group">
                    <label className="form-label">Meal Context</label>
                    <select
                      className="form-select"
                      value={formData.meal_context}
                      onChange={(e) => setFormData({ ...formData, meal_context: e.target.value })}
                    >
                      <option value="fasting">Fasting (Pre-meal)</option>
                      <option value="post_meal">Post Meal (2 hrs after eating)</option>
                      <option value="random">Random Reading</option>
                      <option value="bedtime">Bedtime</option>
                    </select>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Date &amp; Time Recorded *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.recorded_at}
                    onChange={(e) => setFormData({ ...formData, recorded_at: e.target.value })}
                    required
                  />
                  <div className="form-helper">Format: YYYY-MM-DD HH:MM</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. Resting morning reading, before breakfast"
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
                  Save Vital Reading
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
