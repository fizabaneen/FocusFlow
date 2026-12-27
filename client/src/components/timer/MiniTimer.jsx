import { PictureInPicture2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { formatTime, getModeTitle } from '../../config/constants.js';

export default function MiniTimer({ flow }) {
  const [mini, setMini] = useState(null);
  const { isRunning, mode, timeRemaining, toggleTimer, resetTimer, notify } = flow;
  const text = formatTime(Math.ceil(timeRemaining));

  useEffect(() => {
    if (!mini) return;
    const close = () => setMini(null);
    mini.addEventListener('pagehide', close);
    return () => {
      mini.removeEventListener('pagehide', close);
      if (!mini.closed) mini.close();
    };
  }, [mini]);

  useEffect(() => {
    if (mini && !mini.closed) mini.document.title = text + ' · FocusFlow';
  }, [mini, text]);

  async function openMini() {
    if (mini) {
      mini.close();
      setMini(null);
      return;
    }
    try {
      const target = window.documentPictureInPicture
        ? await window.documentPictureInPicture.requestWindow({ width: 304, height: 208 })
        : window.open('', '_blank', 'popup,width=304,height=208');
      if (!target) throw new Error();
      target.document.documentElement.lang = 'en';
      for (const style of document.querySelectorAll('style,link[rel="stylesheet"]')) {
        target.document.head.append(style.cloneNode(true));
      }
      setMini(target);
    } catch {
      notify('Mini timer blocked. Allow picture-in-picture or pop-ups and try again.');
    }
  }

  return (
    <>
      <button className="icon glass" title="Mini timer" aria-label={mini ? 'Close mini timer' : 'Open mini timer'}
        onClick={openMini} aria-pressed={Boolean(mini)}>
        <PictureInPicture2 size={19} />
      </button>
      {mini && !mini.closed && createPortal(
        <main className="mini-timer">
          <strong>{getModeTitle(mode)}</strong>
          <div role="timer">{text}</div>
          <div>
            <button aria-label="Reset timer" onClick={resetTimer}><RotateCcw size={17} /></button>
            <button aria-label={isRunning ? 'Pause' : 'Start'} onClick={() => toggleTimer()}>
              {isRunning ? <Pause size={19} /> : <Play size={19} />}
            </button>
            <button aria-label="Close mini timer" onClick={openMini}><X size={18} /></button>
          </div>
        </main>,
        mini.document.body,
      )}
    </>
  );
}
