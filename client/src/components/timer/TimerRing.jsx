import { AnimatePresence, motion } from 'framer-motion';
import { useRef, useState } from 'react';
import { RING_CIRCUMFERENCE } from '../../config/constants.js';

export default function TimerRing({
  activeTask,
  focusCompletionPulse,
  isRunning,
  mode,
  progress,
  totalDuration,
  timeRemaining,
  timeText,
  onSetDuration,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [durationDraft, setDurationDraft] = useState('');
  const editingRef = useRef(false);
  const startEditing = () => {
    if (isRunning || !onSetDuration) return;
    editingRef.current = true;
    setDurationDraft(String(Math.round(totalDuration / 60)));
    setIsEditing(true);
  };
  const saveDuration = () => {
    if (!editingRef.current) return;
    editingRef.current = false;
    setIsEditing(false);
    onSetDuration(durationDraft);
  };
  const cancelDurationEdit = () => {
    editingRef.current = false;
    setIsEditing(false);
  };
  const activeTaskContent = (
    <div className={`active-focus-task-pill ${activeTask ? 'has-task' : ''}`}>
      <span className="focus-pin-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1" />
        </svg>
      </span>
      <span className="active-task-name">{activeTask?.title || 'One thing at a time.'}</span>
      {activeTask && (
        <>
          <span className={`task-category-tag pill-${activeTask.category.toLowerCase()}`}>
            {activeTask.category}
          </span>
          {activeTask.pomodoroCount > 0 && (
            <span className="active-task-session-count">
              {activeTask.pomodoroCount} session{activeTask.pomodoroCount === 1 ? '' : 's'}
            </span>
          )}
        </>
      )}
    </div>
  );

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
          <circle className="progress-ring-bg" cx="160" cy="160" r="145" strokeWidth="5" />
          <motion.circle
            className={`progress-ring-fill mode-${mode}`}
            cx="160"
            cy="160"
            r="145"
            strokeWidth="5"
            strokeDasharray={RING_CIRCUMFERENCE}
            animate={{ strokeDashoffset: RING_CIRCUMFERENCE * (1 - progress) }}
            transition={{ duration: 0.25, ease: 'linear' }}
          />
        </svg>

        <div className="timer-center-content">
          <span className="session-label" id="current-mode-label">
            {mode === 'pomodoro' ? 'Deep Focus' : mode === 'shortBreak' ? 'Short Break' : 'Long Break'}
          </span>
          {isEditing ? (
            <label className="timer-duration-edit">
              <span className="sr-only">Timer duration in minutes</span>
              <input
                autoFocus
                type="number"
                min="1"
                max={mode === 'pomodoro' ? 90 : mode === 'shortBreak' ? 30 : 60}
                value={durationDraft}
                onChange={(event) => setDurationDraft(event.target.value)}
                onBlur={saveDuration}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') saveDuration();
                  if (event.key === 'Escape') cancelDurationEdit();
                }}
              />
              <span>minutes</span>
            </label>
          ) : (
            <button
              className="time-display timer-time-button"
              type="button"
              disabled={isRunning}
              title={isRunning ? 'Pause the timer to edit its duration' : 'Click to edit timer duration'}
              aria-label={isRunning ? `${timeText}, timer running` : `${timeText}, click to edit duration`}
              onClick={startEditing}
            >
              {timeText}
            </button>
          )}
        </div>
      </div>
      {activeTaskContent}
    </div>
  );
}
