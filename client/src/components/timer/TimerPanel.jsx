import { PERSONAS } from '../../config/constants.js';
import AmbientPlayer from '../audio/AmbientPlayer.jsx';
import FocusSummary from './FocusSummary.jsx';
import TimerControls from './TimerControls.jsx';
import TimerModeTabs from './TimerModeTabs.jsx';
import TimerRing from './TimerRing.jsx';

export default function TimerPanel({
  activeTask,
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
      <div className="persona-selector">
        <label htmlFor="persona-theme-select">Focus Persona</label>
        <select
          id="persona-theme-select"
          aria-label="Select focus persona theme"
          value={persona}
          onChange={(event) => onPersonaChange(event.target.value)}
        >
          {PERSONAS.map(({ value, label }) => (
            <option value={value} key={value}>{label}</option>
          ))}
        </select>
      </div>

      <TimerModeTabs mode={mode} settings={settings} onChange={onModeChange} />
      <TimerRing
        activeTask={activeTask}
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
