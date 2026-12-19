import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Moon, Palette, Sun } from 'lucide-react';
import { THEMES, VISUAL_THEMES } from '../../config/themes.js';

const MODES = [
  { value: 'wallpaper', label: 'Scenes' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'blur', label: 'Blur' },
  { value: 'custom', label: 'My photos' },
];

export const BACKDROP_MODES = MODES.map(({ value }) => value);
const CUSTOM_BACKGROUNDS_DB = 'focusflow-backgrounds';
const CUSTOM_BACKGROUNDS_STORE = 'photos';
const MAX_CUSTOM_BACKGROUNDS = 8;

function openBackgroundDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(CUSTOM_BACKGROUNDS_DB, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(CUSTOM_BACKGROUNDS_STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('Could not open local background storage.'));
  });
}

async function loadCustomBackgrounds() {
  const database = await openBackgroundDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(CUSTOM_BACKGROUNDS_STORE, 'readonly');
    const request = transaction.objectStore(CUSTOM_BACKGROUNDS_STORE).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('Could not load your saved backgrounds.'));
    transaction.oncomplete = () => database.close();
    transaction.onerror = () => database.close();
  });
}

async function saveCustomBackground(background) {
  const database = await openBackgroundDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(CUSTOM_BACKGROUNDS_STORE, 'readwrite');
    transaction.objectStore(CUSTOM_BACKGROUNDS_STORE).put(background);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(new Error('Could not save your background locally.'));
    };
  });
}

async function deleteCustomBackground(id) {
  const database = await openBackgroundDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(CUSTOM_BACKGROUNDS_STORE, 'readwrite');
    transaction.objectStore(CUSTOM_BACKGROUNDS_STORE).delete(id);
    transaction.oncomplete = () => {
      database.close();
      resolve();
    };
    transaction.onerror = () => {
      database.close();
      reject(new Error('Could not remove your saved background.'));
    };
  });
}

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
  const [customBackgrounds, setCustomBackgrounds] = useState([]);
  const controlRef = useRef(null);
  useEffect(() => {
    let active = true;
    loadCustomBackgrounds()
      .then((backgrounds) => {
        if (active) setCustomBackgrounds(backgrounds);
      })
      .catch((error) => onError(error.message));
    return () => {
      active = false;
    };
  }, [onError]);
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
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    const availableSlots = Math.max(0, MAX_CUSTOM_BACKGROUNDS - customBackgrounds.length);
    if (!availableSlots) {
      onError(`You can save up to ${MAX_CUSTOM_BACKGROUNDS} custom backgrounds.`);
      return;
    }
    if (files.length > availableSlots) {
      onError(`Only ${availableSlots} more custom background${availableSlots === 1 ? '' : 's'} can be saved.`);
    }

    const added = [];
    for (const file of files.slice(0, availableSlots)) {
      if (!file.type.startsWith('image/')) {
        onError('Choose image files to use as your backdrop.');
        continue;
      }
      if (file.size > 8_000_000) {
        onError('Choose images smaller than 8 MB.');
        continue;
      }
      try {
        const background = {
          id: window.crypto?.randomUUID?.() || `background-${Date.now()}-${Math.random()}`,
          dataUrl: await optimizeImage(file),
          name: file.name,
        };
        await saveCustomBackground(background);
        added.push(background);
      } catch (error) {
        onError(error.message);
      }
    }
    if (added.length) {
      setCustomBackgrounds((current) => [...current, ...added]);
      onCustomBackgroundChange(added[0].dataUrl);
      onModeChange('custom');
    }
  };

  const removeCustomBackground = async (background) => {
    try {
      await deleteCustomBackground(background.id);
      setCustomBackgrounds((current) => current.filter(({ id }) => id !== background.id));
      if (customBackground === background.dataUrl) {
        onCustomBackgroundChange('');
        onModeChange('wallpaper');
      }
    } catch (error) {
      onError(error.message);
    }
  };

  return (
    <div className="backdrop-control" ref={controlRef}>
      <button
        className="header-btn icon-only"
        type="button"
        title="Themes and backgrounds"
        aria-label="Themes and backgrounds"
        aria-expanded={isOpen}
        aria-controls="backdrop-settings"
        onClick={() => setIsOpen((open) => !open)}
      >
        <Palette size={18} />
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
          <p className="backdrop-settings-title">Themes and backgrounds</p>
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
            <span>Upload photos <small>({customBackgrounds.length}/{MAX_CUSTOM_BACKGROUNDS} saved locally)</small></span>
            <input
              className="backdrop-image-input"
              id="custom-backdrop-file"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
            />
          </label>
          {customBackgrounds.length > 0 && (
            <div className="custom-background-library" aria-label="Your saved backgrounds">
              {customBackgrounds.map((background) => (
                <div className="custom-background-choice" key={background.id}>
                  <button
                    type="button"
                    aria-label={`Use ${background.name || 'custom background'}`}
                    aria-pressed={customBackground === background.dataUrl && mode === 'custom'}
                    onClick={() => {
                      onCustomBackgroundChange(background.dataUrl);
                      onModeChange('custom');
                    }}
                  >
                    <img src={background.dataUrl} alt="" />
                    <span>{background.name || 'My photo'}</span>
                  </button>
                  <button
                    className="custom-background-remove"
                    type="button"
                    aria-label={`Remove ${background.name || 'custom background'}`}
                    onClick={() => removeCustomBackground(background)}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
