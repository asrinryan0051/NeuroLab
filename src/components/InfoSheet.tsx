import { useEffect } from 'react';
import { SimulationInfo } from '../types/course';
import { CloseIcon } from './Icons';

interface InfoSheetProps {
  open: boolean;
  info: SimulationInfo;
  onClose: () => void;
}

export function InfoSheet({ open, info, onClose }: InfoSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="sheet-backdrop" onClick={onClose} role="presentation">
      <div
        className="sheet-panel"
        role="dialog"
        aria-modal="true"
        aria-label={`About ${info.title}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet-header">
          <h3 className="sheet-title">{info.title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close info sheet">
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="info-section">
          <h4>What you are seeing</h4>
          <p>{info.whatYouSee}</p>
        </div>

        <div className="info-section">
          <h4>Why it matters</h4>
          <p>{info.whyItMatters}</p>
        </div>

        <div className="info-section">
          <h4>Everyday example</h4>
          <p>{info.everydayExample}</p>
        </div>

        <button
          type="button"
          className="nav-btn nav-btn-next"
          style={{ maxWidth: '100%', justifyContent: 'center' }}
          onClick={onClose}
        >
          Back to simulation
        </button>
      </div>
    </div>
  );
}
