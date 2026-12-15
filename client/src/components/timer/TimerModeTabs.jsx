import { motion } from 'framer-motion';
import { TIMER_MODES } from '../../config/constants.js';

const MODE_LABELS = {
  pomodoro: 'Focus',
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
        <motion.button
          className={`mode-tab ${mode === timerMode ? 'active' : ''}`}
          data-mode={timerMode}
          role="tab"
          aria-selected={mode === timerMode}
          id={`tab-${timerMode}`}
          type="button"
          key={timerMode}
          onClick={() => onChange(timerMode)}
          whileTap={{ scale: 0.97 }}
        >
          {mode === timerMode && (
            <motion.span
              className="mode-tab-highlight"
              layoutId="timer-mode-highlight"
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            />
          )}
          <span className={`tab-dot ${MODE_DOT_CLASSES[timerMode]}`} />
          <span>{MODE_LABELS[timerMode]}</span>
          <span className="mode-duration-badge">
            {settings[timerMode]}m
          </span>
        </motion.button>
      ))}
    </div>
  );
}
