import { Github, Linkedin, Twitter } from 'lucide-react';

export default function CreatorFooter() {
  return (
    <footer className="creator-footer">
      <div className="creator-attribution">
        <p>
          <strong className="creator-name">Murtaza Ali Khan</strong>
          <span> — Lead Software Engineer &amp; AI/ML Engineer</span>
        </p>
        <nav className="creator-social-links" aria-label="Murtaza Ali Khan social profiles">
          <a href="https://github.com/murtazakhanpro" target="_blank" rel="noopener noreferrer">
            <Github aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a href="https://www.linkedin.com/in/murtazakhanworld/" target="_blank" rel="noopener noreferrer">
            <Linkedin aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a href="https://x.com/murtazakhanpro" target="_blank" rel="noopener noreferrer">
            <Twitter aria-hidden="true" />
            <span>X</span>
          </a>
          <a href="https://www.kaggle.com/murtazakhanpro" target="_blank" rel="noopener noreferrer">
            <span>Kaggle</span>
          </a>
        </nav>
      </div>
      <div className="creator-attribution">
        <p>
          <strong className="creator-name">Fiza Baneen Khan</strong>
          <span> — Software Developer</span>
        </p>
        <nav className="creator-social-links" aria-label="Fiza Baneen Khan social profiles">
          <a href="https://github.com/fizabaneen" target="_blank" rel="noopener noreferrer">
            <Github aria-hidden="true" />
            <span>GitHub</span>
          </a>
          <a href="https://www.linkedin.com/in/fizabaneen/" target="_blank" rel="noopener noreferrer">
            <Linkedin aria-hidden="true" />
            <span>LinkedIn</span>
          </a>
          <a href="https://x.com/fizabaneen" target="_blank" rel="noopener noreferrer">
            <Twitter aria-hidden="true" />
            <span>X</span>
          </a>
        </nav>
      </div>
      <div className="team-lyntica-badge" aria-label="FocusFlow team">
        Built by Murtaza &amp; Fiza
      </div>
    </footer>
  );
}
