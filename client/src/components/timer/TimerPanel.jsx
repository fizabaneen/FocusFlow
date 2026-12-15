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
  onModeChange,
  onReset,
  onSkip,
  onTimerToggle,
}) {
  const progress = totalDuration > 0 ? timeRemaining / totalDuration : 0;
  const timeText = `${String(Math.floor(timeRemaining / 60)).padStart(2, '0')}:${String(Math.floor(timeRemaining % 60)).padStart(2, '0')}`;

  return (
    <section className="panel timer-panel glass-card" aria-label="Pomodoro Timer Section">
      <TimerModeTabs mode={mode} settings={settings} onChange={onModeChange} />
      <TimerRing
        activeTask={activeTask}
        focusCompletionPulse={focusCompletionPulse}
        isRunning={isRunning}
        mode={mode}
        progress={progress}
        timeRemaining={timeRemaining}
        timeText={timeText}
      />
      <TimerControls
        isRunning={isRunning}
        onToggle={() => onTimerToggle(isRunning)}
        onReset={onReset}
        onSkip={onSkip}
      />
    </section>
  );
}
