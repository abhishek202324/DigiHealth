import React, { useState, useEffect } from 'react';
import {
  User,
  Heart,
  AlertTriangle,
  Phone,
  Save,
  CheckCircle2,
  Calendar,
  Mail,
  ShieldCheck,
  Download,
  QrCode
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function ProfilePage({ onOpenEmergencyCard }) {
  const { user, refreshProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    dob: '',
    gender: 'Male',
    blood_group: 'O+',
    phone: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_relation: '',
    allergies: '',
    chronic_conditions: ''
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        dob: user.dob || '',
        gender: user.gender || 'Male',
        blood_group: user.blood_group || 'O+',
        phone: user.phone || '',
        emergency_contact_name: user.emergency_contact_name || '',
        emergency_contact_phone: user.emergency_contact_phone || '',
        emergency_contact_relation: user.emergency_contact_relation || '',
        allergies: user.allergies || '',
        chronic_conditions: user.chronic_conditions || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);
    try {
      await api.updateProfile(formData);
      await refreshProfile();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleExportJson = () => {
    const exportData = {
      user: formData,
      exportedAt: new Date().toISOString(),
      system: 'DigiHealth — Personal Digital Medical Record Management System',
      developer: 'Abhishek Kumar (abhiprajapati906@gmail.com)'
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `digihealth_profile_${new Date().toISOString().substring(0, 10)}.json`;
    a.click();
  };

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Personal Health Profile</h1>
          <p className="page-subtitle">
            Manage your personal biometrics, emergency contact info, and critical allergy warnings.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={handleExportJson}>
            <Download size={15} />
            <span>Export Data</span>
          </button>
          <button className="btn btn-outline-primary" onClick={onOpenEmergencyCard}>
            <QrCode size={15} />
            <span>Emergency Card</span>
          </button>
        </div>
      </div>

      {savedSuccess && (
        <div className="alert alert-success">
          <CheckCircle2 size={18} />
          <span>Profile changes saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Basic Personal Details */}
        <div className="med-card" style={{ marginBottom: '1.5rem' }}>
          <div className="section-card-header">
            <div className="section-card-title">
              <User size={18} color="var(--primary-600)" />
              <span>Personal Details</span>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Vault Identifier)</label>
              <input
                type="email"
                className="form-input"
                value={formData.email}
                disabled
                style={{ background: 'var(--bg-subtle)', color: 'var(--text-muted)' }}
              />
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Date of Birth</label>
              <input
                type="date"
                name="dob"
                className="form-input"
                value={formData.dob}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Gender</label>
              <select
                name="gender"
                className="form-select"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Blood Group *</label>
              <select
                name="blood_group"
                className="form-select"
                value={formData.blood_group}
                onChange={handleChange}
              >
                <option value="O+">O Positive (O+)</option>
                <option value="O-">O Negative (O-)</option>
                <option value="A+">A Positive (A+)</option>
                <option value="A-">A Negative (A-)</option>
                <option value="B+">B Positive (B+)</option>
                <option value="B-">B Negative (B-)</option>
                <option value="AB+">AB Positive (AB+)</option>
                <option value="AB-">AB Negative (AB-)</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Contact Phone</label>
              <input
                type="tel"
                name="phone"
                className="form-input"
                placeholder="+91 98765 43210"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        {/* Critical Health Alerts */}
        <div className="med-card" style={{ marginBottom: '1.5rem' }}>
          <div className="section-card-header">
            <div className="section-card-title" style={{ color: '#b91c1c' }}>
              <AlertTriangle size={18} color="#b91c1c" />
              <span>Critical Health Markers &amp; Allergies</span>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" style={{ color: '#991b1b' }}>
              Known Drug &amp; Environmental Allergies
            </label>
            <input
              type="text"
              name="allergies"
              className="form-input"
              placeholder="e.g. Penicillin, Sulfa drugs, Peanuts, Latex"
              value={formData.allergies}
              onChange={handleChange}
            />
            <div className="form-helper">This will be highlighted in bright red on your emergency card and doctor share views.</div>
          </div>

          <div className="form-group">
            <label className="form-label">Existing Chronic Conditions / Medical History</label>
            <input
              type="text"
              name="chronic_conditions"
              className="form-input"
              placeholder="e.g. Type 2 Diabetes, Mild Asthma, Hypertension"
              value={formData.chronic_conditions}
              onChange={handleChange}
            />
          </div>
        </div>

        {/* Emergency Contact */}
        <div className="med-card" style={{ marginBottom: '2rem' }}>
          <div className="section-card-header">
            <div className="section-card-title">
              <Phone size={18} color="var(--primary-600)" />
              <span>Emergency Contact Information</span>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label">Contact Person Name</label>
              <input
                type="text"
                name="emergency_contact_name"
                className="form-input"
                placeholder="e.g. Rajesh Kumar (Father)"
                value={formData.emergency_contact_name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Emergency Phone Number</label>
              <input
                type="tel"
                name="emergency_contact_phone"
                className="form-input"
                placeholder="e.g. +91 98765 12345"
                value={formData.emergency_contact_phone}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary btn-lg"
          style={{ width: '100%' }}
          disabled={saving}
        >
          <Save size={18} />
          <span>{saving ? 'Saving Profile...' : 'Save Profile Changes'}</span>
        </button>
      </form>
    </div>
  );
}
