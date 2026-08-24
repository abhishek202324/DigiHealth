import React from 'react';
import { Search, Bell, Shield, PlusCircle, QrCode } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenSearch, onOpenEmergencyCard, onQuickAction }) {
  const { user } = useAuth();

  return (
    <header className="app-header">
      <button className="header-search-btn" onClick={onOpenSearch}>
        <Search size={16} />
        <span>Search doctors, diagnosis, medicines...</span>
        <kbd>⌘K</kbd>
      </button>

      <div className="header-actions">
        <button
          className="btn btn-secondary btn-sm"
          onClick={onOpenEmergencyCard}
          title="Emergency Medical Card"
          style={{ gap: '0.4rem' }}
        >
          <QrCode size={16} color="var(--primary-600)" />
          <span>Emergency Card</span>
        </button>

        <button
          className="btn btn-primary btn-sm"
          onClick={() => onQuickAction('add_visit')}
          style={{ gap: '0.4rem' }}
        >
          <PlusCircle size={16} />
          <span>+ Add Visit</span>
        </button>
      </div>
    </header>
  );
}
