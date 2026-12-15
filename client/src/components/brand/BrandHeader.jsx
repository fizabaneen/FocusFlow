<<<<<<< HEAD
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
=======
import { useState } from 'react';
import { BarChart3, Settings } from 'lucide-react';
import FocusFlowLogo from './FocusFlowLogo.jsx';

export default function BrandHeader({
  stats,
  onOpenSettings,
}) {
  const [statsOpen, setStatsOpen] = useState(false);
>>>>>>> origin/main

  return (
    <header className="app-header">
      <FocusFlowLogo />

<<<<<<< HEAD
      <nav className="header-actions" aria-label="FocusFlow tools">
        <div className="header-popover-control" ref={statsControlRef}>
          <button
            className="header-btn icon-only"
            type="button"
            title="Stats and streaks"
            aria-label="Stats and streaks"
            aria-expanded={statsOpen}
            aria-controls={statsOpen ? 'focus-stats-popover' : undefined}
=======
      <div className="header-actions">
        <div className="header-stats-control">
          <button
            className="header-btn icon-only"
            type="button"
            title="Focus statistics"
            aria-label="Focus statistics"
            aria-expanded={statsOpen}
            aria-controls="focus-stats-popover"
>>>>>>> origin/main
            onClick={() => setStatsOpen((isOpen) => !isOpen)}
          >
            <BarChart3 size={18} aria-hidden="true" />
          </button>
          {statsOpen && (
<<<<<<< HEAD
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
          onClick={onOpenSettings}
=======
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
>>>>>>> origin/main
        >
          <Settings size={18} aria-hidden="true" />
        </button>
<<<<<<< HEAD
      </nav>
=======
      </div>
>>>>>>> origin/main
    </header>
  );
}
