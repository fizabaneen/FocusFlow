import { Coffee, Moon, Pause, Play, RotateCcw, Target } from 'lucide-react';
import ActivePill from '../motion/ActivePill.jsx';
import IconSwap from '../motion/IconSwap.jsx';
import BreakGuide from './BreakGuide.jsx';
import RollingTime from './RollingTime.jsx';

const modes = [
  ['pomodoro', 'Focus', Target],
  ['shortBreak', 'Guided Break', Coffee],
  ['longBreak', 'Long Break', Moon],
];

const quotes = [
  'One thing at a time, one moment at a time.',
  'Start small. Momentum will find you.',
  'Quiet mind, steady hands.',
  'Leave the rest for later. This is enough for now.',
];

function sessionStatus({ mode, isRunning, endsAt, stats, timeRemaining, totalDuration }) {
  const parts = [];
  if (mode === 'pomodoro') parts.push(`Session ${(stats.sessionsCompleted % 4) + 1} of 4`);
  if (isRunning && endsAt) {
    parts.push('Ends at ' + new Date(endsAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }));
  } else {
    parts.push(Math.ceil(timeRemaining) < totalDuration ? 'Paused' : 'Ready');
  }
  return parts.join(' · ');
}

export default function TimerPanel({ flow, showQuote }) {
  const { mode, isRunning, settings, totalDuration, timeRemaining } = flow;
  const remaining = Math.ceil(timeRemaining);
  const progress = Math.min(1, Math.max(0, 1 - remaining / totalDuration));
  const isBreak = mode !== 'pomodoro';
  return (
    <main className={isBreak ? 'stage on-break' : 'stage'}>
      <div className="modes glass" role="group" aria-label="Timer mode">
        {modes.map(([key, label, Icon]) => (
          <button key={key} aria-pressed={mode === key} onClick={() => flow.changeMode(key)}>
            {mode === key && <ActivePill group="timer-mode" />}
            <Icon size={17} />
            {label} <span>{settings[key]}m</span>
          </button>
        ))}
      </div>
      <div role="timer" aria-label="Time remaining" className={remaining >= 6000 ? 'digits extended' : 'digits'}>
        <RollingTime seconds={remaining} />
      </div>
      <div className="session-progress">
        <div className="session-track" data-running={isRunning} aria-hidden="true">
          <span style={{ transform: `scaleX(${progress})` }} />
        </div>
        <p>{sessionStatus(flow)}</p>
      </div>
      <div className="timer-controls">
        <button className="icon glass" aria-label="Reset timer" title="Reset timer (R)" onClick={flow.resetTimer}>
          <RotateCcw size={21} />
        </button>
        <button className="start" data-running={isRunning} title="Start or pause (Space)" onClick={() => flow.toggleTimer()}>
          <IconSwap id={isRunning ? 'pause' : 'play'}>
            {isRunning ? <Pause size={21} fill="currentColor" /> : <Play size={21} fill="currentColor" />}
          </IconSwap>
          {isRunning ? 'Pause' : remaining < totalDuration ? 'Resume' : 'Start'}
        </button>
        <button className="icon glass" title="Add five minutes" aria-label="Add five minutes"
          disabled={totalDuration + 300 > 180 * 60} onClick={flow.addFiveMinutes}>+5m</button>
      </div>
      {isBreak ? <BreakGuide key={flow.sessionId} flow={flow} /> : showQuote && (
        <p className="quote">{quotes[flow.stats.sessionsCompleted % quotes.length]}</p>
      )}
    </main>
  );
}
