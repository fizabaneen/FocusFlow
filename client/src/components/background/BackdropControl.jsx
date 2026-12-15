import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Layers, Moon, Sun } from 'lucide-react';
import { THEMES, VISUAL_THEMES } from '../../config/themes.js';

const MODES = [
  { value: 'wallpaper', label: 'Wallpaper + HUD' },
  { value: 'minimal', label: 'Minimal Solid' },
  { value: 'blur', label: 'Blur Level' },
  { value: 'custom', label: 'Custom Image' },
];

export const BACKDROP_MODES = MODES.map(({ value }) => value);

function optimizeImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read that image.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('That file is not a supported image.'));
      image.onload = () => {
        const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Image processing is unavailable in this browser.'));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/webp', 0.78);
        if (dataUrl.length > 1_800_000) {
          reject(new Error('That image is too large to save locally. Choose a smaller image.'));
          return;
        }
        resolve(dataUrl);
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function BackdropControl({
  mode,
  blurLevel,
  persona,
  theme,
  visualTheme,
  customBackground,
  wallpapers,
  selectedWallpaper,
  onModeChange,
  onBlurLevelChange,
  onPersonaChange,
  onThemeToggle,
  onVisualThemeChange,
  onCustomBackgroundChange,
  onSelectWallpaper,
  onError,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const controlRef = useRef(null);
  const wallpaperChoices = selectedWallpaper
    && !wallpapers.some((wallpaper) => wallpaper.id === selectedWallpaper.id)
    ? [selectedWallpaper, ...wallpapers]
    : wallpapers;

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

  const handleImageChange = async (event) => {
    const [file] = event.target.files || [];
    event.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onError('Choose an image file to use as your backdrop.');
      return;
    }
    if (file.size > 8_000_000) {
      onError('Choose an image smaller than 8 MB.');
      return;
    }
    try {
      onCustomBackgroundChange(await optimizeImage(file));
      onModeChange('custom');
    } catch (error) {
      onError(error.message);
    }
  };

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
      <AnimatePresence>
        {isOpen && (
        <motion.div
          className="backdrop-settings-panel"
          id="backdrop-settings"
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
        >
          <p className="backdrop-settings-title">Backdrop</p>
          <label className="backdrop-persona-label" htmlFor="visual-theme">
            <span>Visual theme</span>
            <select
              className="backdrop-persona-select"
              id="visual-theme"
              value={visualTheme}
              onChange={(event) => onVisualThemeChange(event.target.value)}
            >
              {VISUAL_THEMES.map(({ value, label }) => (
                <option value={value} key={value}>{label}</option>
              ))}
            </select>
          </label>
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
          {wallpaperChoices.length > 0 && (
            <section className="wallpaper-library" aria-label="Wallpaper library">
              <p className="wallpaper-library-title">Choose a wallpaper</p>
              <div className="wallpaper-library-grid">
                {wallpaperChoices.map((wallpaper) => (
                  <button
                    className={`wallpaper-choice ${selectedWallpaper?.id === wallpaper.id ? 'active' : ''}`}
                    type="button"
                    key={wallpaper.id}
                    aria-label={`Use ${wallpaper.alt || wallpaper.id} wallpaper`}
                    aria-pressed={selectedWallpaper?.id === wallpaper.id}
                    onClick={() => onSelectWallpaper(wallpaper)}
                  >
                    <img src={wallpaper.url} alt="" loading="lazy" />
                    <span>{wallpaper.alt || wallpaper.id}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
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
          <label className="backdrop-persona-label" htmlFor="custom-backdrop-file">
            <span>Local image <small>(saved on this device)</small></span>
            <input
              className="backdrop-image-input"
              id="custom-backdrop-file"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
          </label>
          {customBackground && (
            <button
              className="backdrop-theme-toggle"
              type="button"
              onClick={() => {
                onCustomBackgroundChange('');
                onModeChange('minimal');
              }}
            >
              <span>Remove custom image</span>
            </button>
          )}
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
