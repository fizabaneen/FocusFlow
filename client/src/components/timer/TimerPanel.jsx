import TimerControls from './TimerControls.jsx';
import TimerModeTabs from './TimerModeTabs.jsx';
import TimerRing from './TimerRing.jsx';

export default function TimerPanel({
  activeTask,
  focusCompletionPulse,
  isRunning,
  mode,
  settings,
  timeRemaining,
  totalDuration,
  dailyFocusMinutes,
  dailyGoalMinutes,
  onModeChange,
  onReset,
  onSetDuration,
  onSkip,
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
      <TimerModeTabs mode={mode} settings={settings} onChange={onModeChange} />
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
      <TimerControls
        isRunning={isRunning}
        mode={mode}
        timeText={timeText}
        onToggle={() => onTimerToggle(isRunning)}
        onReset={onReset}
        onSkip={onSkip}
      />
      <div className="daily-focus-progress" aria-label="Daily focus goal progress">
        <div className="daily-focus-progress-copy">
          <span>Today&apos;s focus</span>
          <strong>{Math.floor(dailyFocusMinutes)} / {dailyGoalMinutes} min</strong>
        </div>
        <div
          className="daily-focus-progress-track"
          role="progressbar"
          aria-label="Daily focus goal"
          aria-valuemin="0"
          aria-valuemax={dailyGoalMinutes}
          aria-valuenow={Math.min(dailyGoalMinutes, Math.floor(dailyFocusMinutes))}
        >
          <span style={{ width: `${Math.min(100, (dailyFocusMinutes / dailyGoalMinutes) * 100)}%` }} />
        </div>
      </div>
    </section>
  );
}
