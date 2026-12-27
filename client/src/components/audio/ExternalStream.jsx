import { useEffect, useRef, useState } from 'react';

export function parseStream(raw) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    const host = url.hostname.replace(/^(www\.|m\.)/, '');
    if (['youtube.com', 'youtube-nocookie.com', 'youtu.be'].includes(host)) {
      const id = url.searchParams.get('v') || url.pathname.split('/').pop();
      if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
      return { video: 'https://www.youtube-nocookie.com/embed/' + id };
    }
    return { audio: url.href };
  } catch {
    return null;
  }
}

const stream = parseStream(import.meta.env.VITE_FOCUS_AUDIO_URL);

export default function ExternalStream({ mode, isRunning, isOpen, playing, setPlaying }) {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [error, setError] = useState('');
  const priorMode = useRef(mode);

  useEffect(() => {
    const player = ref.current;
    if (!player) return;
    player.volume = mode === 'pomodoro' ? 0.45 : 0.08;
    const enteredBreak = priorMode.current === 'pomodoro' && mode !== 'pomodoro';
    if (!isRunning && !enteredBreak) player.pause();
    priorMode.current = mode;
  }, [mode, isRunning]);

  useEffect(() => {
    if (!isOpen) setEnabled(false);
  }, [isOpen]);

  if (!stream) return null;
  if (stream.video) {
    return enabled
      ? <iframe className="stream" title="External focus video" src={stream.video} allow="encrypted-media; picture-in-picture" />
      : <button className="soft" onClick={() => setEnabled(true)}>Open YouTube player</button>;
  }

  async function toggle() {
    const player = ref.current;
    if (!player.paused) {
      player.pause();
      return;
    }
    setError('');
    try {
      if (player.error) player.load();
      await player.play();
    } catch {
      setError('Stream unavailable or blocked. Press play to retry or use a local sound.');
    }
  }

  return (
    <div>
      <audio ref={ref} src={stream.audio} loop preload="none"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => { setPlaying(false); setError('Stream unavailable. Press play to retry.'); }} />
      <button className="soft" onClick={toggle}>{playing ? 'Pause' : 'Play'} external stream</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
