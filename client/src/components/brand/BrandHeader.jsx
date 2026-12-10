import { useEffect, useState } from 'react';
import { Moon, Settings, Sun, Volume2, VolumeX } from 'lucide-react';
import BackdropControl from '../background/BackdropControl.jsx';
import FocusFlowLogo from './FocusFlowLogo.jsx';
import HeaderBadge from './HeaderBadge.jsx';

function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Good morning, peaceful focus';
  if (hour >= 12 && hour < 17) return 'Good afternoon, enter flow state';
  if (hour >= 17 && hour < 22) return 'Good evening, cozy wrap-up';
  return 'Late night quiet focus';
}

export default function BrandHeader({
  backdropMode,
  blurLevel,
  soundEnabled,
  stats,
  theme,
  onBackdropModeChange,
  onBlurLevelChange,
  onOpenSettings,
  onThemeToggle,
  onSoundToggle,
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 600000);
    return () => window.clearInterval(interval);
  }, []);

  const streakCount = stats.sessionsCompleted % 4;

  return (
    <header className="app-header glass-card">
      <FocusFlowLogo />

      <div className="date-greeting-panel">
        <span className="live-date">
          {now.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
        </span>
        <span className="cozy-greeting">{getGreeting(now)}</span>
      </div>

      <div className="header-streak" aria-label="Daily focus streak">
        <span className="header-streak-label">Daily streak</span>
        <span className="streak-ratio">{streakCount} / 4</span>
        <div className="pomo-dots" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <span className={`pomo-dot ${index < streakCount ? 'completed' : ''}`} key={index} />
          ))}
        </div>
      </div>

      <div className="header-actions">
        <BackdropControl
          mode={backdropMode}
          blurLevel={blurLevel}
          onModeChange={onBackdropModeChange}
          onBlurLevelChange={onBlurLevelChange}
        />
        <button
          className="header-btn icon-only"
          type="button"
          title={soundEnabled ? 'Mute Sound Chimes' : 'Enable Sound Chimes'}
          aria-label="Toggle Sound Chimes"
          aria-pressed={soundEnabled}
          onClick={onSoundToggle}
        >
          {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
        <button
          className="header-btn icon-only"
          type="button"
          title="Timer Settings"
          aria-label="Timer Settings"
          onClick={onOpenSettings}
        >
          <Settings size={18} />
        </button>
        <HeaderBadge />
        <button
          className="header-btn theme-toggle"
          type="button"
          title="Switch Theme (Dark / Light)"
          aria-label="Toggle Theme"
          aria-pressed={theme === 'light'}
          onClick={onThemeToggle}
        >
          <span className="toggle-track">
            <span className="toggle-thumb">
              <Sun className="sun-icon" size={14} strokeWidth={2.5} />
              <Moon className="moon-icon" size={14} strokeWidth={2.5} />
            </span>
          </span>
        </button>
      </div>
    </header>
  );
}
