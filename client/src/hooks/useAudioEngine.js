import { useCallback, useMemo, useRef } from 'react';

export function useAudioEngine(enabled) {
  const contextRef = useRef(null);

  const getContext = useCallback(() => {
    if (!contextRef.current) {
      if (navigator.userActivation?.hasBeenActive === false) return null;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      contextRef.current = new AudioContextClass();
    }
    if (contextRef.current.state === 'suspended') {
      contextRef.current.resume().catch(() => console.warn('Chime playback was blocked.'));
    }
    return contextRef.current;
  }, []);

  const playTick = useCallback(() => {
    if (!enabled) return;
    try {
      const context = getContext();
      if (!context) return;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, now);
      oscillator.frequency.exponentialRampToValueAtTime(400, now + 0.04);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.05);
    } catch (error) {
      console.warn('Audio playback error:', error);
    }
  }, [enabled, getContext]);

  const playBellChime = useCallback((preview = false) => {
    if (!enabled && !preview) return;
    try {
      const context = getContext();
      if (!context) return;
      const now = context.currentTime;
      const frequencies = [528, 1056, 1584, 2112];
      const gains = [0.4, 0.22, 0.12, 0.05];

      frequencies.forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(frequency, now);
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(gains[index], now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2 - index * 0.4);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(now);
        oscillator.stop(now + 3.5);
      });
    } catch (error) {
      console.warn('Audio playback error:', error);
    }
  }, [enabled, getContext]);

  return useMemo(() => ({ getContext, playTick, playBellChime }), [
    getContext,
    playBellChime,
    playTick,
  ]);
}
