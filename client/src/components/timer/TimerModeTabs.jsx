import { TIMER_MODES } from '../../config/constants.js';

const MODE_LABELS = {
  pomodoro: 'Pomodoro',
  shortBreak: 'Short Break',
  longBreak: 'Long Break',
};

const MODE_DOT_CLASSES = {
  pomodoro: 'pomodoro-dot',
  shortBreak: 'short-break-dot',
  longBreak: 'long-break-dot',
};

export default function TimerModeTabs({ mode, settings, onChange }) {
  return (
    <div className="timer-mode-tabs" role="tablist" aria-label="Timer mode">
      {TIMER_MODES.map((timerMode) => (
        <button
          className={`mode-tab ${mode === timerMode ? 'active' : ''}`}
          data-mode={timerMode}
          role="tab"
          aria-selected={mode === timerMode}
          id={`tab-${timerMode}`}
          type="button"
          key={timerMode}
          onClick={() => onChange(timerMode)}
        >
          <span className={`tab-dot ${MODE_DOT_CLASSES[timerMode]}`} />
          <span>{MODE_LABELS[timerMode]}</span>
          <span className="mode-duration-badge">
            {settings[timerMode]}m
          </span>
        </button>
      ))}
    </div>
  );
}
