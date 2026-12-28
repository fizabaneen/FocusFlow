import { useEffect, useRef, useState } from 'react';
import { createMixer } from '../components/audio/soundscapes.js';

export function useSoundscapes({ isRunning, mode, autoMusic, sceneTrack, volumes, onError, streamPlaying, officialOpen }) {
  const [playing, setPlaying] = useState([]);
  const [error, setError] = useState('');
  const mixer = useRef(null);
  const resume = useRef(null);
  const priorTrack = useRef(sceneTrack);
  const previous = useRef({ mode, isRunning: false });

  useEffect(() => () => {
    mixer.current?.engine.close();
    mixer.current = null;
  }, []);

  useEffect(() => {
    const before = previous.current;
    previous.current = { mode, isRunning };
    const enteringBreak = before.mode === 'pomodoro' && mode !== 'pomodoro';
    if (enteringBreak) return;
    if (isRunning && (!before.isRunning || before.mode !== mode)) {
      const defaults = autoMusic && !streamPlaying && !officialOpen && mode === 'pomodoro' ? [sceneTrack] : [];
      const selected = officialOpen ? [] : resume.current ?? defaults;
      setPlaying((active) => active.length ? active : selected);
    } else if (!isRunning && (before.isRunning || before.mode !== mode)) {
      setPlaying([]);
    }
  }, [autoMusic, isRunning, mode, officialOpen, sceneTrack, streamPlaying]);

  useEffect(() => {
    if (officialOpen) setPlaying([]);
  }, [officialOpen]);

  useEffect(() => {
    const before = priorTrack.current;
    priorTrack.current = sceneTrack;
    if (before === sceneTrack) return;
    const swap = (tracks) => (tracks.includes(before)
      ? [...new Set(tracks.map((id) => (id === before ? sceneTrack : id)))]
      : tracks);
    if (resume.current) resume.current = swap(resume.current);
    setPlaying(swap);
  }, [sceneTrack]);

  useEffect(() => {
    let cancelled = false;
    let timeout;
    async function sync() {
      if (playing.length === 0) {
        mixer.current?.engine.update([], volumes, 0);
        return;
      }
      try {
        if (!mixer.current && navigator.userActivation?.hasBeenActive === false) {
          setPlaying([]);
          onError('Timer restored. Press play to resume audio.');
          return;
        }
        if (!mixer.current) {
          const Context = window.AudioContext || window.webkitAudioContext;
          const context = new Context();
          mixer.current = { context, engine: createMixer(context) };
        }
        const { context, engine } = mixer.current;
        if (context.state !== 'running') {
          await Promise.race([
            context.resume(),
            new Promise((_, reject) => { timeout = setTimeout(reject, 2500); }),
          ]);
        }
        if (cancelled) return;
        engine.update(playing, volumes, mode === 'pomodoro' ? 0.85 : 0.14);
        setError('');
      } catch {
        if (cancelled) return;
        mixer.current?.engine.close();
        mixer.current = null;
        const message = 'Audio unavailable. Allow playback and press play to retry.';
        setError(message);
        setPlaying([]);
        onError(message);
      }
    }
    sync();
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [playing, volumes, mode, onError]);

  function toggle(id) {
    const next = playing.includes(id) ? playing.filter((track) => track !== id) : [...playing, id];
    resume.current = next;
    setPlaying(next);
  }

  return { playing, toggle, error };
}
