import AmbientPlayer from '../audio/AmbientPlayer.jsx';
import FocusSummary from './FocusSummary.jsx';
import TimerControls from './TimerControls.jsx';
import TimerModeTabs from './TimerModeTabs.jsx';
import TimerRing from './TimerRing.jsx';
import PersonaThemeSelector from './PersonaThemeSelector.jsx';

export default function TimerPanel({
  activeTask,
  focusCompletionPulse,
  isRunning,
  mode,
  persona,
  settings,
  stats,
  timeRemaining,
  totalDuration,
  onModeChange,
  onPersonaChange,
  onReset,
  onSkip,
  onTimerToggle,
  notify,
}) {
  const progress = totalDuration > 0 ? timeRemaining / totalDuration : 0;
  const timeText = `${String(Math.floor(timeRemaining / 60)).padStart(2, '0')}:${String(Math.floor(timeRemaining % 60)).padStart(2, '0')}`;

  return (
    <section className="panel timer-panel glass-card" aria-label="Pomodoro Timer Section">
      <PersonaThemeSelector selectedTheme={persona} onChange={onPersonaChange} />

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
        mode={mode}
        onToggle={() => onTimerToggle(isRunning)}
        onReset={onReset}
        onSkip={onSkip}
      />

      <div className="timer-footer-stats">
        <AmbientPlayer
          track={settings.pianoTrack}
          volume={settings.pianoVolume}
          onError={notify}
        />
        <FocusSummary
          pomodoroDuration={settings.pomodoro}
          totalMinutes={stats.totalFocusMinutes}
        />
      </div>
    </section>
  );
}
