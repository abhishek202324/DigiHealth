import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="app-footer">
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
  );
}
