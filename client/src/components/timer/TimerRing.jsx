import { AnimatePresence, motion } from 'framer-motion';
import { RING_CIRCUMFERENCE } from '../../config/constants.js';

export default function TimerRing({
  activeTask,
  focusCompletionPulse,
  isRunning,
  mode,
  progress,
  timeRemaining,
  timeText,
}) {
  return (
    <div className="timer-visual-container">
      <div className={`timer-circle-wrapper ${isRunning ? 'timer-running' : ''}`}>
        <AnimatePresence initial={false}>
          {focusCompletionPulse > 0 && (
            <motion.div
              key={focusCompletionPulse}
              className="timer-completion-aura"
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: [0, 0.8, 0], scale: [0.94, 1.04, 1.12] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.25, ease: 'easeInOut' }}
            />
          )}
        </AnimatePresence>
        <svg className="progress-ring" viewBox="0 0 320 320" width="100%" height="100%" aria-hidden="true">
          <circle className="progress-ring-bg" cx="160" cy="160" r="145" strokeWidth="12" />
          <motion.circle
            className={`progress-ring-fill mode-${mode}`}
            cx="160"
            cy="160"
            r="145"
            strokeWidth="12"
            strokeDasharray={RING_CIRCUMFERENCE}
            animate={{ strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress) }}
            transition={{ duration: 0.25, ease: 'linear' }}
          />
        </svg>

        <div className="timer-center-content">
          <span className="session-label" id="current-mode-label">
            {mode === 'pomodoro' ? 'Deep Focus' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
          </span>
          <div className="time-display" aria-live="polite" aria-label={`${Math.ceil(timeRemaining)} seconds remaining`}>
            {timeText}
          </div>
          <div className={`active-focus-task-pill ${activeTask ? 'has-task' : ''}`}>
            <span className="focus-pin-icon" aria-hidden="true">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <circle cx="12" cy="12" r="5" />
                <circle cx="12" cy="12" r="1" />
              </svg>
            </span>
            <span className="active-task-name">{activeTask?.title || 'Select a task to focus on'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
