import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext';

// Styles
import './styles/variables.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/dashboard.css';
import './styles/visits.css';
import './styles/prescriptions.css';
import './styles/reports.css';
import './styles/vitals.css';
import './styles/timeline.css';
import './styles/share.css';
import './styles/landing.css';

// Components
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FilePreviewModal from './components/FilePreviewModal';
import GlobalSearchModal from './components/GlobalSearchModal';
import EmergencyCardModal from './components/EmergencyCardModal';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import VisitsPage from './pages/VisitsPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import ReportsPage from './pages/ReportsPage';
import VitalsTrackerPage from './pages/VitalsTrackerPage';
import TimelinePage from './pages/TimelinePage';
import ShareManagerPage from './pages/ShareManagerPage';
import DoctorViewPortal from './pages/DoctorViewPortal';
import ProfilePage from './pages/ProfilePage';

export default function App() {
  const { user, loading } = useAuth();

  // Navigation State
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [authView, setAuthView] = useState('landing'); // 'landing', 'login', 'register'

  // Modals & Overlay States
  const [previewFile, setPreviewFile] = useState(null); // { url, title, type }
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isEmergencyCardOpen, setIsEmergencyCardOpen] = useState(false);

  // Quick Action Modal triggers
  const [actionModalType, setActionModalType] = useState(null); // 'add_visit', 'upload_rx', 'upload_report', 'record_vital'

  // Doctor Share Public Token Routing (via hash or URL)
  const [doctorShareToken, setDoctorShareToken] = useState(null);

  useEffect(() => {
    // Check if URL has #shared/token or /shared/token
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#shared/')) {
        const token = hash.replace('#shared/', '');
        setDoctorShareToken(token);
      } else {
        setDoctorShareToken(null);
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Global Keyboard Shortcut (⌘K or Ctrl+K for Search)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // 1. Render Public Doctor View Portal if visiting shared link
  if (doctorShareToken) {
    return (
      <>
        <DoctorViewPortal
          token={doctorShareToken}
          onBackToApp={() => {
            window.location.hash = '';
            setDoctorShareToken(null);
          }}
          onSelectFilePreview={(url, title, type) => setPreviewFile({ url, title, type })}
        />
        {previewFile && (
          <FilePreviewModal
            fileUrl={previewFile.url}
            title={previewFile.title}
            fileType={previewFile.type}
            onClose={() => setPreviewFile(null)}
          />
        )}
      </>
    );
  }

  // 2. Loading screen while authenticating
  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'var(--bg-app)',
          fontFamily: 'var(--font-heading)',
          fontWeight: 700,
          color: 'var(--primary-700)'
        }}
      >
        Initializing DigiHealth Protocol...
      </div>
    );
  }

  // 3. Unauthenticated Views (Landing, Login, Register)
  if (!user) {
    if (authView === 'login') {
      return (
        <LoginPage
          onGoRegister={() => setAuthView('register')}
          onGoLanding={() => setAuthView('landing')}
        />
      );
    }
    if (authView === 'register') {
      return (
        <RegisterPage
          onGoLogin={() => setAuthView('login')}
          onGoLanding={() => setAuthView('landing')}
        />
      );
    }
    return (
      <LandingPage
        onGoLogin={() => setAuthView('login')}
        onGoRegister={() => setAuthView('register')}
      />
    );
  }

  // 4. Authenticated Patient Dashboard Shell
  const renderCurrentPage = () => {
    switch (currentTab) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={(tab) => setCurrentTab(tab)}
            onOpenActionModal={(type) => {
              if (type === 'add_visit') setCurrentTab('visits');
              if (type === 'upload_rx') setCurrentTab('prescriptions');
              if (type === 'upload_report') setCurrentTab('reports');
              if (type === 'record_vital') setCurrentTab('vitals');
              setActionModalType(type);
            }}
            onSelectFilePreview={(url, title, type) => setPreviewFile({ url, title, type })}
          />
        );
      case 'visits':
        return (
          <VisitsPage
            onSelectFilePreview={(url, title, type) => setPreviewFile({ url, title, type })}
            isAddModalOpenFromParent={actionModalType === 'add_visit'}
            onCloseAddModal={() => setActionModalType(null)}
          />
        );
      case 'prescriptions':
        return (
          <PrescriptionsPage
            onSelectFilePreview={(url, title, type) => setPreviewFile({ url, title, type })}
            isUploadModalOpenFromParent={actionModalType === 'upload_rx'}
            onCloseUploadModal={() => setActionModalType(null)}
          />
        );
      case 'reports':
        return (
          <ReportsPage
            onSelectFilePreview={(url, title, type) => setPreviewFile({ url, title, type })}
            isUploadModalOpenFromParent={actionModalType === 'upload_report'}
            onCloseUploadModal={() => setActionModalType(null)}
          />
        );
      case 'vitals':
        return (
          <VitalsTrackerPage
            isAddModalOpenFromParent={actionModalType === 'record_vital'}
            onCloseAddModal={() => setActionModalType(null)}
          />
        );
      case 'timeline':
        return (
          <TimelinePage
            onSelectFilePreview={(url, title, type) => setPreviewFile({ url, title, type })}
          />
        );
      case 'share':
        return (
          <ShareManagerPage
            onOpenDoctorPortalDirectly={(token) => {
              window.location.hash = `shared/${token}`;
            }}
          />
        );
      case 'profile':
        return (
          <ProfilePage
            onOpenEmergencyCard={() => setIsEmergencyCardOpen(true)}
          />
        );
      default:
        return <DashboardPage onNavigate={(tab) => setCurrentTab(tab)} />;
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      {/* Main Container */}
      <div className="app-main">
        {/* Top Navbar */}
        <Navbar
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenEmergencyCard={() => setIsEmergencyCardOpen(true)}
          onQuickAction={(type) => {
            setCurrentTab('visits');
            setActionModalType(type);
          }}
        />

        {/* Page Content */}
        {renderCurrentPage()}

        {/* Footer */}
        <Footer />
      </div>

      {/* Lightbox Document Viewer */}
      {previewFile && (
        <FilePreviewModal
          fileUrl={previewFile.url}
          title={previewFile.title}
          fileType={previewFile.type}
          onClose={() => setPreviewFile(null)}
        />
      )}

      {/* Global Instant Search Modal */}
      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectRecord={(type, id) => {
          if (type === 'visits') setCurrentTab('visits');
          if (type === 'prescriptions') setCurrentTab('prescriptions');
          if (type === 'reports') setCurrentTab('reports');
        }}
      />

      {/* Emergency Medical ID Card Modal */}
      <EmergencyCardModal
        isOpen={isEmergencyCardOpen}
        onClose={() => setIsEmergencyCardOpen(false)}
      />
    </div>
  );
}
