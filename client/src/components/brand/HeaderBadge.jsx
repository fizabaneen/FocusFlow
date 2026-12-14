import { ArrowUpRight } from 'lucide-react';

export default function HeaderBadge() {
  return (
    <a
      className="header-brand-badge"
      href="https://lyntica.com"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Built by Lyntica, visit Lyntica website"
    >
      <span>Built&nbsp;by&nbsp;</span><strong>Lyntica</strong>
      <ArrowUpRight size={13} aria-hidden="true" />
    </a>
  );
}
