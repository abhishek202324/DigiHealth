import React from 'react';
import {
  ShieldCheck,
  Stethoscope,
  FileText,
  FlaskConical,
  Activity,
  Share2,
  Lock,
  ArrowRight,
  Calendar
} from 'lucide-react';

export default function LandingPage({ onGoLogin, onGoRegister }) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-app)' }}>
      {/* Navigation */}
      <nav className="landing-navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="brand-logo-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="brand-name">DigiHealth</div>
            <div className="brand-tagline">Personal Health Locker</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button className="btn btn-secondary" onClick={onGoLogin}>
            Sign In
          </button>
          <button className="btn btn-primary" onClick={onGoRegister}>
            Create Account
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-pill-badge">
          <ShieldCheck size={15} />
          <span>Patient-Owned &bull; 100% Private Health Vault</span>
        </div>

        <h1 className="hero-main-heading">
          Your Complete Medical History, <br />
          <span>Organized &amp; Under Your Control.</span>
        </h1>

        <p className="hero-subtext">
          No more lost paper prescriptions or scattered lab reports.
          Store doctor visits, track vital trends over time, and share time-limited records with your doctors seamlessly.
        </p>

        <div className="hero-cta-group">
          <button className="btn btn-primary btn-lg" onClick={onGoRegister}>
            <span>Get Started &mdash; It's Free</span>
            <ArrowRight size={18} />
          </button>
          <button className="btn btn-secondary btn-lg" onClick={onGoLogin}>
            <span>Sign In to Your Records</span>
          </button>
        </div>
      </section>

      {/* Interactive Core Pillars */}
      <section className="features-section">
        <div className="section-tag">How DigiHealth Works</div>
        <h2 className="section-heading-center">Simple for Patients, Trusted by Doctors</h2>

        <div className="features-grid">
          {/* Card 1 */}
          <div className="feature-item-card">
            <div className="feature-icon-wrapper">
              <Stethoscope size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Doctor Visit Records</h3>
            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Log each doctor visit with diagnosis, advice, and attach prescription photos or PDFs in one simple step.
            </p>
          </div>

          {/* Card 2 */}
          <div className="feature-item-card">
            <div className="feature-icon-wrapper" style={{ background: '#e0f2fe', color: '#0284c7' }}>
              <FlaskConical size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Lab &amp; Diagnostic Reports</h3>
            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Upload Blood tests, X-Rays, MRI scans, and ECG tracings categorized for quick search and inspection.
            </p>
          </div>

          {/* Card 3 */}
          <div className="feature-item-card">
            <div className="feature-icon-wrapper" style={{ background: '#fee2e2', color: '#e11d48' }}>
              <Activity size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Health Vitals &amp; Charts</h3>
            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Track Blood Pressure, Heart Rate, Weight, and Blood Sugar with clean visual historical trend graphs.
            </p>
          </div>

          {/* Card 4 */}
          <div className="feature-item-card">
            <div className="feature-icon-wrapper" style={{ background: '#ecfdf5', color: '#059669' }}>
              <Share2 size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Temporary Doctor Share</h3>
            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Visiting a new doctor? Create an expiring temporary link with optional PIN security to share selected records.
            </p>
          </div>

          {/* Card 5 */}
          <div className="feature-item-card">
            <div className="feature-icon-wrapper" style={{ background: '#fae8ff', color: '#9333ea' }}>
              <Calendar size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Medical Timeline</h3>
            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6' }}>
              A clean chronological timeline combining all treatments, tests, and vital measurements.
            </p>
          </div>

          {/* Card 6 */}
          <div className="feature-item-card">
            <div className="feature-icon-wrapper" style={{ background: '#fffbeb', color: '#d97706' }}>
              <Lock size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Emergency Medical ID</h3>
            <p style={{ fontSize: '0.9375rem', lineHeight: '1.6' }}>
              Instant printable card with your Blood Group, Critical Drug Allergies, and Emergency Contacts.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="app-footer" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ShieldCheck size={16} color="var(--primary-600)" />
          <span>DigiHealth &mdash; Personal Digital Medical Record Management System</span>
        </div>
        <div>
          <span>Designed &amp; Developed by </span>
          <strong className="footer-author">Abhishek Kumar</strong>
          <span> &bull; </span>
          <a href="mailto:abhiprajapati906@gmail.com" className="footer-email">abhiprajapati906@gmail.com</a>
        </div>
        <div>
          <span>&copy; {new Date().getFullYear()} All Rights Reserved.</span>
        </div>
      </footer>
    </div>
  );
}
