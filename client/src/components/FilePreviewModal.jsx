import React from 'react';
import { X, Download, FileText, ExternalLink } from 'lucide-react';

export default function FilePreviewModal({ fileUrl, title, fileType, onClose }) {
  if (!fileUrl) return null;

  const isPdf = fileType === 'application/pdf' || fileUrl.toLowerCase().endsWith('.pdf');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-dialog doc-preview-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header" style={{ background: 'var(--bg-surface)' }}>
          <div className="modal-title">
            <FileText size={20} color="var(--primary-600)" />
            <span>{title || 'Medical Document'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <a
              href={fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="btn btn-secondary btn-sm"
            >
              <Download size={15} />
              <span>Download</span>
            </a>
            <button className="btn btn-secondary btn-icon-only" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="doc-viewer-canvas">
          {isPdf ? (
            <iframe
              src={fileUrl}
              title={title}
              style={{ width: '100%', height: '100%', border: 'none', background: '#fff' }}
            />
          ) : (
            <img src={fileUrl} alt={title} />
          )}
        </div>
      </div>
    </div>
  );
}
