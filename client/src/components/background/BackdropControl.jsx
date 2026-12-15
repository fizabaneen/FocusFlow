import { useEffect, useRef, useState } from 'react';
import { Layers, Moon, Sun } from 'lucide-react';
import { THEMES } from '../../config/themes.js';

const MODES = [
  { value: 'wallpaper', label: 'Wallpaper + HUD' },
  { value: 'minimal', label: 'Minimal Solid' },
  { value: 'blur', label: 'Blur Level' },
];

export const BACKDROP_MODES = MODES.map(({ value }) => value);

export default function BackdropControl({
  mode,
  blurLevel,
  persona,
  theme,
  onModeChange,
  onBlurLevelChange,
  onPersonaChange,
  onThemeToggle,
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
    <div className="backdrop-control" ref={controlRef}>
      <button
        className="header-btn icon-only"
        type="button"
        title="Backgrounds"
        aria-label="Backgrounds"
        aria-expanded={isOpen}
        aria-controls="backdrop-settings"
        onClick={() => setIsOpen((open) => !open)}
      >
        <Layers size={18} />
      </button>
      {isOpen && (
        <div className="backdrop-settings-panel" id="backdrop-settings">
          <p className="backdrop-settings-title">Backdrop</p>
          <div className="backdrop-mode-options" role="group" aria-label="Backdrop mode">
            {MODES.map((option) => (
              <button
                className={`backdrop-mode-option ${mode === option.value ? 'active' : ''}`}
                type="button"
                key={option.value}
                aria-pressed={mode === option.value}
                onClick={() => onModeChange(option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <label className="backdrop-persona-label" htmlFor="backdrop-persona">
            <span>Focus style</span>
            <select
              className="backdrop-persona-select"
              id="backdrop-persona"
              value={persona}
              onChange={(event) => onPersonaChange(event.target.value)}
            >
              {THEMES.map(({ value, label }) => (
                <option value={value} key={value}>{label}</option>
              ))}
            </select>
          </label>
          <button className="backdrop-theme-toggle" type="button" onClick={onThemeToggle}>
            {theme === 'dark' ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            <span>Switch to {theme === 'dark' ? 'light' : 'dark'} theme</span>
          </button>
          <label className="backdrop-blur-label" htmlFor="backdrop-blur-level">
            <span>Blur level</span>
            <output htmlFor="backdrop-blur-level">{blurLevel}px</output>
          </label>
          <input
            className="range-slider backdrop-blur-slider"
            id="backdrop-blur-level"
            type="range"
            min="0"
            max="24"
            step="1"
            value={blurLevel}
            onChange={(event) => onBlurLevelChange(Number(event.target.value))}
          />
        </div>
      )}
    </div>
  );
}
