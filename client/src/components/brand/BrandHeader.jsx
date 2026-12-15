import { useEffect, useRef, useState } from 'react';
import { BarChart3, Settings } from 'lucide-react';
import BackdropControl from '../background/BackdropControl.jsx';
import FocusFlowLogo from './FocusFlowLogo.jsx';

export default function BrandHeader({
  backdropMode,
  blurLevel,
  persona,
  stats,
  theme,
  onBackdropModeChange,
  onBlurLevelChange,
  onPersonaChange,
  onOpenSettings,
  onThemeToggle,
}) {
  const [statsOpen, setStatsOpen] = useState(false);
  const statsControlRef = useRef(null);
  const cycleProgress = stats.sessionsCompleted % 4;

  useEffect(() => {
    if (!statsOpen) return undefined;

    const closeOnOutsideClick = (event) => {
      if (!statsControlRef.current?.contains(event.target)) setStatsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setStatsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [statsOpen]);

  return (
    <header className="app-header">
      <FocusFlowLogo />

      <nav className="header-actions" aria-label="FocusFlow tools">
        <div className="header-popover-control" ref={statsControlRef}>
          <button
            className="header-btn icon-only"
            type="button"
            title="Stats and streaks"
            aria-label="Stats and streaks"
            aria-expanded={statsOpen}
            aria-controls={statsOpen ? 'focus-stats-popover' : undefined}
            onClick={() => setStatsOpen((isOpen) => !isOpen)}
          >
            <BarChart3 size={18} aria-hidden="true" />
          </button>
          {statsOpen && (
            <div className="focus-stats-popover" id="focus-stats-popover" role="region" aria-label="Focus statistics">
              <p className="focus-stats-title">Your focus</p>
              <div className="focus-stats-row">
                <span>Focus minutes</span>
                <strong>{stats.totalFocusMinutes}</strong>
              </div>
              <div className="focus-stats-row">
                <span>Sessions completed</span>
                <strong>{stats.sessionsCompleted}</strong>
              </div>
              <div className="focus-stats-row">
                <span>Sessions this cycle</span>
                <strong>{cycleProgress} / 4</strong>
              </div>
              <div className="focus-stats-dots" aria-hidden="true">
                {Array.from({ length: 4 }, (_, index) => (
                  <span className={index < cycleProgress ? 'completed' : ''} key={index} />
                ))}
              </div>
            </div>
          )}
        </div>

        <BackdropControl
          mode={backdropMode}
          blurLevel={blurLevel}
          persona={persona}
          onModeChange={onBackdropModeChange}
          onBlurLevelChange={onBlurLevelChange}
          onPersonaChange={onPersonaChange}
          onThemeToggle={onThemeToggle}
        />

        <button
          className="header-btn icon-only"
          type="button"
          title="Timer settings"
          aria-label="Timer settings"
          onClick={() => {
            setStatsOpen(false);
            onOpenSettings();
          }}
        >
          <Settings size={18} aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
