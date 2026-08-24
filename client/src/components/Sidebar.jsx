import React from 'react';
import {
  LayoutDashboard,
  Stethoscope,
  FlaskConical,
  Activity,
  CalendarDays,
  Share2,
  User,
  ShieldCheck,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ currentTab, setCurrentTab }) {
  const { user, logout } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Health Overview', icon: LayoutDashboard },
    { id: 'visits', label: 'Visits & Prescriptions', icon: Stethoscope },
    { id: 'reports', label: 'Diagnostic Reports', icon: FlaskConical },
    { id: 'vitals', label: 'Vitals Tracker', icon: Activity },
    { id: 'timeline', label: 'Medical Timeline', icon: CalendarDays },
    { id: 'share', label: 'Share with Doctor', icon: Share2 },
    { id: 'profile', label: 'My Health Profile', icon: User },
  ];

  return (
    <aside className="app-sidebar">
      <div className="sidebar-header">
        <div className="brand-logo-icon">
          <ShieldCheck size={22} />
        </div>
        <div className="brand-info">
          <div className="brand-name">DigiHealth</div>
          <div className="brand-tagline">Health Records</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-title">Medical Records</div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              className={`nav-link-item ${isActive ? 'active' : ''}`}
              onClick={() => setCurrentTab(item.id)}
            >
              <Icon className="nav-icon" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {user && (
        <div className="sidebar-patient-card">
          <div className="patient-avatar">
            {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="patient-info">
            <div className="patient-name">{user.name}</div>
            <div className="patient-blood">
              {user.blood_group ? `Blood: ${user.blood_group}` : 'Patient'}
            </div>
          </div>
          <button
            className="btn btn-secondary btn-icon-only"
            title="Log Out"
            onClick={logout}
            style={{ padding: '0.35rem', border: 'none', background: 'transparent' }}
          >
            <LogOut size={16} color="var(--text-muted)" />
          </button>
        </div>
      )}
    </aside>
  );
}
