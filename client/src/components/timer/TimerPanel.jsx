import { Coffee, Moon, Pause, Play, RotateCcw, Target } from 'lucide-react';
import { formatTime } from '../../config/constants.js';
import BreakGuide from './BreakGuide.jsx';

const modes = [
  ['pomodoro', 'Focus', Target],
  ['shortBreak', 'Guided Break', Coffee],
  ['longBreak', 'Long Break', Moon],
];

export default function TimerPanel({ flow, showQuote }) {
  const { mode, isRunning, settings, totalDuration, timeRemaining } = flow;
  const remaining = Math.ceil(timeRemaining);
  const isBreak = mode !== 'pomodoro';
  return (
    <main className={isBreak ? 'stage on-break' : 'stage'}>
      <div className="modes glass" role="group" aria-label="Timer mode">
        {modes.map(([key, label, Icon]) => (
          <button key={key} aria-pressed={mode === key} onClick={() => flow.changeMode(key)}>
            <Icon size={17} />
            {label} <span>{settings[key]}m</span>
          </button>
        ))}
      </div>
      <div role="timer" aria-label="Time remaining" className={remaining >= 6000 ? 'digits extended' : 'digits'}>
        {formatTime(remaining)}
      </div>
      <div className="timer-controls">
        <button className="icon glass" aria-label="Reset timer" title="Reset timer (R)" onClick={flow.resetTimer}>
          <RotateCcw size={21} />
        </button>
        <button className="start" title="Start or pause (Space)" onClick={() => flow.toggleTimer()}>
          {isRunning ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
          {isRunning ? 'Pause' : remaining < totalDuration ? 'Resume' : 'Start'}
        </button>
        <button className="icon glass" title="Add five minutes" aria-label="Add five minutes"
          disabled={totalDuration + 300 > 180 * 60} onClick={flow.addFiveMinutes}>+5m</button>
      </div>
      {isBreak ? <BreakGuide key={flow.sessionId} flow={flow} /> : showQuote && (
        <p className="quote">“One thing at a time, one moment at a time.”</p>
      )}
    </main>
  );
}
