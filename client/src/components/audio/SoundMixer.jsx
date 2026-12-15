import { AnimatePresence, motion } from 'framer-motion';
import { Howl } from 'howler';
import { Music2, Pause, Play, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const TRACKS = [
  { id: 'brownNoise', label: 'Brown noise', detail: 'Low, steady hush' },
  { id: 'softRain', label: 'Soft rain', detail: 'Gentle pink noise' },
  { id: 'lofiBeats', label: 'Lofi beats', detail: 'Warm synthesized chords' },
];

function createLoopWav(track) {
  const sampleRate = 22050;
  const duration = 4;
  const sampleCount = sampleRate * duration;
  const bytesPerSample = 2;
  const buffer = new ArrayBuffer(44 + sampleCount * bytesPerSample);
  const view = new DataView(buffer);
  const writeText = (offset, text) => {
    for (let index = 0; index < text.length; index += 1) {
      view.setUint8(offset + index, text.charCodeAt(index));
    }
  };

  writeText(0, 'RIFF');
  view.setUint32(4, 36 + sampleCount * bytesPerSample, true);
  writeText(8, 'WAVE');
  writeText(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeText(36, 'data');
  view.setUint32(40, sampleCount * bytesPerSample, true);

  let brown = 0;
  let pink = 0;
  const chord = [130.81, 164.81, 196, 246.94];
  for (let index = 0; index < sampleCount; index += 1) {
    const time = index / sampleRate;
    const white = Math.random() * 2 - 1;
    let sample;
    if (track === 'brownNoise') {
      brown = (brown + 0.025 * white) / 1.025;
      sample = brown * 8;
    } else if (track === 'softRain') {
      pink = pink * 0.985 + white * 0.015;
      sample = pink * 3.4 + white * 0.07;
    } else {
      const swell = 0.8 + Math.sin((Math.PI * 2 * time) / duration) * 0.08;
      const kickPhase = time % 1;
      const kick = Math.sin(Math.PI * 2 * (82 - kickPhase * 34) * kickPhase)
        * Math.exp(-kickPhase * 13);
      const barPhase = time % 2;
      const snare = barPhase > 1
        ? white * Math.exp(-(barPhase - 1) * 24)
        : 0;
      sample = chord.reduce(
        (sum, frequency, voice) => sum + Math.sin(Math.PI * 2 * frequency * time + voice * 0.08),
        0,
      ) * 0.045 * swell + kick * 0.08 + snare * 0.035 + white * 0.006;
    }

    const fadeLength = sampleRate * 0.035;
    const fade = Math.min(1, index / fadeLength, (sampleCount - index - 1) / fadeLength);
    const value = Math.max(-1, Math.min(1, sample * fade));
    view.setInt16(44 + index * bytesPerSample, Math.round(value * 32767), true);
  }

  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

export default function SoundMixer({ volumes, onVolumeChange, onError }) {
  const [isOpen, setIsOpen] = useState(false);
  const [playingTracks, setPlayingTracks] = useState({});
  const controlRef = useRef(null);
  const soundsRef = useRef(new Map());

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsideClick = (event) => {
      if (!controlRef.current?.contains(event.target)) setIsOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isOpen]);

  useEffect(() => {
    TRACKS.forEach(({ id }) => {
      const sound = soundsRef.current.get(id)?.sound;
      if (sound) sound.volume(volumes[id] || 0);
    });
  }, [volumes]);

  useEffect(() => () => {
    soundsRef.current.forEach(({ sound, url }) => {
      sound.unload();
      URL.revokeObjectURL(url);
    });
  }, []);

  const toggleTrack = (trackId) => {
    const existing = soundsRef.current.get(trackId);
    if (playingTracks[trackId]) {
      existing?.sound.stop();
      setPlayingTracks((current) => ({ ...current, [trackId]: false }));
      return;
    }

    try {
      const entry = existing || (() => {
        const url = createLoopWav(trackId);
        const sound = new Howl({
          src: [url],
          format: ['wav'],
          loop: true,
          volume: volumes[trackId] || 0,
          onloaderror: () => onError(`Could not load ${trackId} audio.`),
          onplayerror: () => {
            setPlayingTracks((current) => ({ ...current, [trackId]: false }));
            onError('Audio playback was blocked. Try pressing Play again.');
          },
        });
        const created = { sound, url };
        soundsRef.current.set(trackId, created);
        return created;
      })();
      entry.sound.play();
      setPlayingTracks((current) => ({ ...current, [trackId]: true }));
    } catch (error) {
      onError(`Unable to start ${trackId} audio: ${error.message}`);
    }
  };

  return (
    <div className="ambient-music-control" ref={controlRef}>
      <button
        className="focus-tool-trigger"
        type="button"
        title="Ambient sound mixer"
        aria-label="Ambient sound mixer"
        aria-expanded={isOpen}
        aria-controls="ambient-mixer-popover"
        onClick={() => setIsOpen((open) => !open)}
      >
        <Music2 size={17} aria-hidden="true" />
        <span>Ambient Music</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="ambient-mixer-popover"
            id="ambient-mixer-popover"
            aria-label="Ambient sound mixer"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
          >
            <div className="ambient-mixer-header">
              <div>
                <h2>Ambient sound</h2>
                <span>Made locally, works offline</span>
              </div>
              <button
                className="ambient-mixer-close"
                type="button"
                aria-label="Close sound mixer"
                onClick={() => setIsOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="sound-mixer-tracks">
              {TRACKS.map(({ id, label, detail }) => (
                <section className="sound-mixer-track" key={id}>
                  <div className="sound-mixer-track-heading">
                    <button
                      className={`sound-track-play ${playingTracks[id] ? 'playing' : ''}`}
                      type="button"
                      aria-label={`${playingTracks[id] ? 'Pause' : 'Play'} ${label}`}
                      aria-pressed={Boolean(playingTracks[id])}
                      onClick={() => toggleTrack(id)}
                    >
                      {playingTracks[id]
                        ? <Pause size={15} aria-hidden="true" />
                        : <Play size={15} aria-hidden="true" />}
                    </button>
                    <div>
                      <strong>{label}</strong>
                      <span>{detail}</span>
                    </div>
                    <output htmlFor={`volume-${id}`}>{Math.round((volumes[id] || 0) * 100)}%</output>
                  </div>
                  <label className="sr-only" htmlFor={`volume-${id}`}>{label} volume</label>
                  <input
                    id={`volume-${id}`}
                    className="range-slider sound-track-volume"
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volumes[id] || 0}
                    onChange={(event) => onVolumeChange(id, event.target.value)}
                  />
                </section>
              ))}
            </div>
            <p className="sound-mixer-note"><Volume2 size={13} aria-hidden="true" /> Each layer has its own volume.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
