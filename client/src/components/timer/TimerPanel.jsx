import TimerControls from './TimerControls.jsx';
import TimerModeTabs from './TimerModeTabs.jsx';
import TimerRing from './TimerRing.jsx';

export default function TimerPanel({
  activeTask,
  focusCompletionPulse,
  isRunning,
  mode,
  sessionCounts,
  settings,
  timeRemaining,
  totalDuration,
  audioControl,
  tasksControl,
  showQuote,
  onModeChange,
  onSetDuration,
  onTimerToggle,
}) {
  const progress = totalDuration > 0 ? timeRemaining / totalDuration : 0;
  const timeText = `${String(Math.floor(timeRemaining / 60)).padStart(2, '0')}:${String(Math.floor(timeRemaining % 60)).padStart(2, '0')}`;

  return (
    <section
      className="panel timer-panel glass-card"
      data-timer-style="ring"
      aria-label="Pomodoro Timer Section"
    >
      <TimerModeTabs
        mode={mode}
        settings={settings}
        sessionCounts={sessionCounts}
        onChange={onModeChange}
      />
      <TimerRing
        activeTask={activeTask}
        focusCompletionPulse={focusCompletionPulse}
        isRunning={isRunning}
        mode={mode}
        progress={progress}
        totalDuration={totalDuration}
        timeRemaining={timeRemaining}
        timeText={timeText}
        onSetDuration={onSetDuration}
      />
      {showQuote && (
        <p className="timer-quote">
          “The sun’s rays do not burn until brought to a focus.”
        </p>
      )}
      <TimerControls
        audioControl={audioControl}
        isRunning={isRunning}
        mode={mode}
        tasksControl={tasksControl}
        timeText={timeText}
        onToggle={() => onTimerToggle(isRunning)}
      />
    </section>
  );
}
