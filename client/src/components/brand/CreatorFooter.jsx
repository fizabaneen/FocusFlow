import { Github, Linkedin, Twitter } from 'lucide-react';

export default function CreatorFooter() {
  return (
    <footer className="creator-footer">
      <div className="creator-attribution">
        <p>
          Engineered by <strong className="creator-name">Fiza Baneen Khan</strong>
          <span> — Software Engineer</span>
        </p>
        <nav className="creator-social-links" aria-label="Creator social profiles">
          <a href="https://github.com" target="_blank" rel="noopener noreferrer">
            <Github aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer">
            <Linkedin aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer">
            <Twitter aria-hidden="true" />
            <span>X</span>
          </a>
        </nav>
      </div>
      <a
        className="team-lyntica-badge"
        href="https://lyntica.com"
        target="_blank"
        rel="noopener noreferrer"
      >
        Powered by Team Lyntica
      </a>
    </footer>
  );
}
