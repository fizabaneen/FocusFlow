import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';

export default function TimerControls({ isRunning, onToggle, onReset, onSkip }) {
  return (
    <div className="timer-controls">
      <button
        className="control-btn primary"
        type="button"
        title="Start / Pause Timer (Space)"
        aria-label={isRunning ? 'Pause Timer' : 'Start Timer'}
        onClick={onToggle}
      >
        {isRunning ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        <span>{isRunning ? 'Pause' : 'Start'}</span>
      </button>
      <button
<<<<<<< HEAD
        className="control-btn secondary reset-icon-btn"
=======
        className="control-btn secondary"
>>>>>>> origin/main
        type="button"
        title="Reset Session (R)"
        aria-label="Reset Timer"
        onClick={onReset}
      >
<<<<<<< HEAD
        <RotateCcw size={18} strokeWidth={2.2} />
      </button>
      <button
        className="control-btn secondary skip-btn"
=======
        <RotateCcw size={20} strokeWidth={2.2} />
        <span>Reset</span>
      </button>
      <button
        className="control-btn secondary"
>>>>>>> origin/main
        type="button"
        title="Skip Session (S)"
        aria-label="Skip to next session"
        onClick={onSkip}
      >
        <SkipForward size={20} strokeWidth={2.2} />
        <span>Skip</span>
      </button>
    </div>
  );
}
