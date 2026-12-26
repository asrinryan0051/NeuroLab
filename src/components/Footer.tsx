export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p className="site-footer-line site-footer-copy">© 2026 NeuroLab</p>
        <p className="site-footer-line">
          Found a bug or want to suggest a lesson?{' '}
          <a href="mailto:asrinryandev@gmail.com" className="site-footer-link">
            Email
          </a>
        </p>
        <p className="site-footer-line site-footer-author">
          <span>Built by Asrin Ryan C</span>
          <span className="site-footer-sep" aria-hidden="true">
            ·
          </span>
          <a
            href="https://github.com/asrinryan0051"
            target="_blank"
            rel="noreferrer"
            className="site-footer-link"
          >
            GitHub
          </a>
          <span className="site-footer-sep" aria-hidden="true">
            ·
          </span>
          <a
            href="https://www.linkedin.com/in/asrin-ryan-c-845598354/"
            target="_blank"
            rel="noreferrer"
            className="site-footer-link"
          >
            LinkedIn
          </a>
        </p>
      </div>
    </footer>
  );
}
