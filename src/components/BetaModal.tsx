import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';

interface BetaModalProps {
  open: boolean;
  onClose: () => void;
}

export function BetaModal({ open, onClose }: BetaModalProps) {
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => continueRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="beta-backdrop" role="presentation">
      <div
        className="beta-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="beta-modal-title"
        aria-describedby="beta-modal-desc"
      >
        <div className="beta-header">
          <div className="beta-title-row">
            <span className="dev-pill">Beta</span>
            <h2 id="beta-modal-title" className="beta-title">
              NeuroLab Beta
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close beta notice"
          >
            <CloseIcon size={19} />
          </button>
        </div>

        <p id="beta-modal-desc" className="beta-text">
          Welcome! NeuroLab is currently in beta and available for testing. We are still developing
          new chapters and improving the experience, so you may find some issues. Your feedback is
          welcome.
        </p>

        <div className="beta-actions">
          <button
            ref={continueRef}
            type="button"
            className="nav-btn nav-btn-next beta-continue-btn"
            onClick={onClose}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
