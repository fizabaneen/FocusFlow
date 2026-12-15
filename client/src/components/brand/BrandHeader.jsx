import { useState } from 'react';
import { BarChart3, Settings } from 'lucide-react';
import FocusFlowLogo from './FocusFlowLogo.jsx';

export default function BrandHeader({
  stats,
  onOpenSettings,
}) {
  const [statsOpen, setStatsOpen] = useState(false);

  return (
    <header className="app-header">
      <FocusFlowLogo />

      <div className="header-actions">
        <div className="header-stats-control">
          <button
            className="header-btn icon-only"
            type="button"
            title="Focus statistics"
            aria-label="Focus statistics"
            aria-expanded={statsOpen}
            aria-controls="focus-stats-popover"
            onClick={() => setStatsOpen((isOpen) => !isOpen)}
          >
            <BarChart3 size={18} aria-hidden="true" />
          </button>
          {statsOpen && (
            <div className="header-stats-popover" id="focus-stats-popover" role="region" aria-label="Focus statistics">
              <div className="header-stats-item">
                <span>Focus today</span>
                <strong>{stats.totalFocusMinutes} min</strong>
              </div>
              <div className="header-stats-item">
                <span>Sessions</span>
                <strong>{stats.sessionsCompleted}</strong>
              </div>
            </div>
          )}
        </div>
        <button
          className="header-btn icon-only"
          type="button"
          title="Timer Settings"
          aria-label="Timer Settings"
          onClick={() => {
            setStatsOpen(false);
            onOpenSettings();
          }}
        >
          <Settings size={18} />
        </button>
      </div>
    </header>
  );
}
