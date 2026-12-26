export function Logo() {
  return (
    <span className="logo-btn" aria-label="NeuroLab">
      <svg width="24" height="24" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <line x1="6" y1="8" x2="21" y2="14" stroke="var(--accent)" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="6" y1="20" x2="21" y2="14" stroke="var(--wire-neg)" strokeWidth="2" strokeLinecap="round" />
        <line x1="6" y1="8" x2="6" y2="20" stroke="var(--border-strong)" strokeWidth="1.4" strokeDasharray="2 2" />
        <circle cx="6" cy="8" r="3.4" fill="var(--node-fill)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="6" cy="20" r="3.4" fill="var(--node-fill)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="21" cy="14" r="4.2" fill="var(--accent)" stroke="var(--ink)" strokeWidth="2" />
        <circle cx="13.5" cy="11" r="1.8" fill="var(--amber)" />
      </svg>
      <span>
        Neuro<span className="logo-accent">Lab</span>
      </span>
    </span>
  );
}
