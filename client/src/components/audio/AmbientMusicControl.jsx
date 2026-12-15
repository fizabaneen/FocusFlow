import { Music2, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AUDIO_TRACKS } from '../../config/constants.js';
import AmbientPlayer from './AmbientPlayer.jsx';

export default function AmbientMusicControl({
  onError,
  onTrackChange,
  onVolumeChange,
  track,
  volume,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const controlRef = useRef(null);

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

  return (
    <div className="ambient-music-control" ref={controlRef}>
      <button
        className="focus-tool-trigger"
        type="button"
        title="Ambient music"
        aria-label="Ambient music mixer"
        aria-expanded={isOpen}
        aria-controls="ambient-mixer-popover"
        onClick={() => setIsOpen((open) => !open)}
      >
        <Music2 size={17} aria-hidden="true" />
        <span>Ambient Music</span>
      </button>

      <div
        className="ambient-mixer-popover"
        id="ambient-mixer-popover"
        aria-label="Ambient music mixer"
        hidden={!isOpen}
      >
        <div className="ambient-mixer-header">
          <div>
            <h2>Ambient music</h2>
            <span>Set the room for focus</span>
          </div>
          <button
            className="ambient-mixer-close"
            type="button"
            aria-label="Close music mixer"
            onClick={() => setIsOpen(false)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <AmbientPlayer track={track} volume={volume} onError={onError} />

        <label className="ambient-mixer-field" htmlFor="ambient-track-select">
          <span>Track</span>
          <select
            id="ambient-track-select"
            value={track}
            onChange={(event) => onTrackChange(event.target.value)}
          >
            {AUDIO_TRACKS.map(({ value, label }) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
        </label>

        <label className="ambient-mixer-volume" htmlFor="ambient-volume">
          <span><Volume2 size={15} aria-hidden="true" /> Volume</span>
          <output htmlFor="ambient-volume">{Math.round(volume * 100)}%</output>
        </label>
        <input
          id="ambient-volume"
          className="range-slider"
          type="range"
          min="0"
          max="1"
          step="0.05"
          value={volume}
          onChange={(event) => onVolumeChange(event.target.value)}
        />
      </div>
    </div>
  );
}
