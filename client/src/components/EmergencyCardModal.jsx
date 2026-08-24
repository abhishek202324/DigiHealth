import React from 'react';
import { X, ShieldAlert, Heart, Phone, AlertTriangle, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function EmergencyCardModal({ isOpen, onClose }) {
  const { user } = useAuth();

  if (!isOpen || !user) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '540px' }}
      >
        <div className="modal-header">
          <div className="modal-title" style={{ color: '#b91c1c' }}>
            <ShieldAlert size={22} color="#b91c1c" />
            <span>Emergency Medical ID</span>
          </div>
          <button className="btn btn-secondary btn-icon-only" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" id="printable-emergency-card">
          <div
            style={{
              background: 'linear-gradient(135deg, #fef2f2, #fff1f2)',
              border: '2px solid #fecaca',
              borderRadius: 'var(--radius-lg)',
              padding: '1.5rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            {/* Top header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #fca5a5', paddingBottom: '0.875rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#991b1b' }}>{user.name}</div>
                <div style={{ fontSize: '0.8125rem', color: '#b91c1c' }}>
                  DOB: {user.dob || 'Not specified'} ({user.gender || 'Patient'})
                </div>
              </div>
              <div
                style={{
                  background: '#b91c1c',
                  color: 'white',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 800,
                  fontSize: '1.125rem',
                  textAlign: 'center'
                }}
              >
                {user.blood_group || 'O+'}
              </div>
            </div>

            {/* Critical Allergies */}
            <div style={{ marginBottom: '1rem', background: '#fff', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #fee2e2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#dc2626', fontWeight: 700, fontSize: '0.8125rem', marginBottom: '0.25rem' }}>
                <AlertTriangle size={15} />
                <span>CRITICAL ALLERGIES</span>
              </div>
              <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9375rem' }}>
                {user.allergies || 'No known drug allergies reported'}
              </div>
            </div>

            {/* Chronic Conditions */}
            <div style={{ marginBottom: '1rem', background: '#fff', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #fee2e2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#0369a1', fontWeight: 700, fontSize: '0.8125rem', marginBottom: '0.25rem' }}>
                <Heart size={15} />
                <span>EXISTING MEDICAL CONDITIONS</span>
              </div>
              <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.9375rem' }}>
                {user.chronic_conditions || 'None reported'}
              </div>
            </div>

            {/* Emergency Contacts */}
            <div style={{ background: '#fff', padding: '0.75rem', borderRadius: 'var(--radius-md)', border: '1px solid #fee2e2' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#047857', fontWeight: 700, fontSize: '0.8125rem', marginBottom: '0.25rem' }}>
                <Phone size={15} />
                <span>EMERGENCY CONTACT</span>
              </div>
              <div style={{ fontWeight: 700, color: '#1e293b' }}>
                {user.emergency_contact_name || 'Contact Not Configured'}
              </div>
              <div style={{ fontSize: '0.875rem', color: '#047857', fontWeight: 600 }}>
                {user.emergency_contact_phone || 'N/A'}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            <Printer size={16} />
            <span>Print Emergency Card</span>
          </button>
        </div>
      </div>
    </div>
  );
}
