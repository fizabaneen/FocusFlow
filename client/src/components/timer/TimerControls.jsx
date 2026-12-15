import { Pause, PictureInPicture, Play, RotateCcw, SkipForward } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

export default function TimerControls({
  isRunning,
  mode,
  timeText,
  onToggle,
  onReset,
  onSkip,
}) {
  const pipWindowRef = useRef(null);
  const pipTimerRef = useRef(null);
  const pipModeRef = useRef(null);
  const [pipOpen, setPipOpen] = useState(false);

  useEffect(() => {
    if (pipTimerRef.current) pipTimerRef.current.textContent = timeText;
    if (pipModeRef.current) {
      pipModeRef.current.textContent = mode === 'pomodoro'
        ? 'FOCUS'
        : mode === 'shortBreak' ? 'SHORT BREAK' : 'LONG BREAK';
    }
  }, [mode, timeText]);

  const openPictureInPicture = async () => {
    const pipApi = window.documentPictureInPicture;
    if (!pipApi) {
      window.alert('Floating timer is not supported in this browser.');
      return;
    }
    try {
      const pipWindow = await pipApi.requestWindow({ width: 300, height: 190 });
      pipWindowRef.current = pipWindow;
      pipWindow.document.title = 'FocusFlow — Mini Timer';
      pipWindow.document.body.replaceChildren();
      document.querySelectorAll('link[rel="stylesheet"]').forEach((stylesheet) => {
        pipWindow.document.head.append(stylesheet.cloneNode(true));
      });

      const style = pipWindow.document.createElement('style');
      style.textContent = `
        * { box-sizing: border-box; }
        body {
          display: grid;
          min-height: 100vh;
          margin: 0;
          place-items: center;
          background: #111117;
          color: #f7f7fb;
          font-family: Inter, system-ui, sans-serif;
        }
        main { text-align: center; }
        .mode {
          color: #a5b4fc;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: .16em;
        }
        .time {
          margin-top: 12px;
          font: 700 58px/1 'JetBrains Mono', monospace;
          font-variant-numeric: tabular-nums;
          letter-spacing: -.08em;
        }
        .brand { margin-top: 12px; color: #8b8d9a; font-size: 11px; }
      `;
      pipWindow.document.head.append(style);

      const content = pipWindow.document.createElement('main');
      const modeLabel = pipWindow.document.createElement('div');
      modeLabel.className = 'mode';
      modeLabel.textContent = mode === 'pomodoro'
        ? 'FOCUS'
        : mode === 'shortBreak' ? 'SHORT BREAK' : 'LONG BREAK';
      const timer = pipWindow.document.createElement('div');
      timer.className = 'time';
      timer.textContent = timeText;
      const brand = pipWindow.document.createElement('div');
      brand.className = 'brand';
      brand.textContent = 'FocusFlow';
      content.append(modeLabel, timer, brand);
      pipWindow.document.body.append(content);
      pipTimerRef.current = timer;
      pipModeRef.current = modeLabel;
      setPipOpen(true);

      pipWindow.addEventListener('pagehide', () => {
        pipWindowRef.current = null;
        pipTimerRef.current = null;
        pipModeRef.current = null;
        setPipOpen(false);
      }, { once: true });
    } catch (error) {
      window.alert(`Could not open the floating timer: ${error.message}`);
    }
  };

  return (
    <div className="timer-controls">
      <button
        className="control-btn primary"
        type="button"
        title="Start / Pause Timer (Space)"
        aria-label={isRunning ? 'Pause Timer' : 'Start Timer'}
        onClick={onToggle}
      >
        {isRunning ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
        <span>{isRunning ? 'Pause' : 'Start'}</span>
      </button>
      <button
        className="control-btn secondary pip-btn"
        type="button"
        title="Open floating timer"
        aria-label="Open floating timer"
        aria-pressed={pipOpen}
        onClick={openPictureInPicture}
      >
        <PictureInPicture size={18} aria-hidden="true" />
      </button>
      <button
        className="control-btn secondary reset-icon-btn"
        type="button"
        title="Reset Session (R)"
        aria-label="Reset Timer"
        onClick={onReset}
      >
        <RotateCcw size={18} strokeWidth={2.2} />
      </button>
      <button
        className="control-btn secondary skip-btn"
        type="button"
        title="Skip Session (S)"
        aria-label="Skip to next session"
        onClick={onSkip}
      >
        <SkipForward size={20} strokeWidth={2.2} />
        <span>Skip</span>
      </button>
    </div>
  );
}
