import { useEffect, useState } from 'react';
import { Check, Music2, Trash2, Upload } from 'lucide-react';
import { currentScene, SCENES } from '../../config/wallpapers.js';
import { trackForScene } from '../../config/tracks.js';
import { useFocusStore } from '../../store/useFocusStore.js';
import Modal from '../layout/Modal.jsx';

const EFFECT_LABELS = { snow: 'Falling snow', rain: 'Falling rain', petals: 'Drifting petals' };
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

export default function BackdropControl({ onClose }) {
  const store = useFocusStore();
  const {
    customBackground, setCustomBackground: onCustomBackgroundChange,
    setBackdropMode: onModeChange, setSelectedWallpaper, blurLevel, setBlurLevel,
    showEffects, setShowEffects,
  } = store;
  const activeScene = currentScene(store);
  const [error, onError] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [customBackgrounds, setCustomBackgrounds] = useState([]);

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

  function select(scene) {
    onError('');
    setSelectedWallpaper(scene);
    onModeChange('wallpaper');
  }

  async function applyUrl(event) {
    event.preventDefault();
    onError('');
    if (!/^https:\/\//i.test(url.trim())) {
      onError('Enter an HTTPS image URL.');
      return;
    }
    setLoading(true);
    try {
      const image = new Image();
      image.referrerPolicy = 'no-referrer';
      image.src = new URL(url).href;
      await image.decode();
      select({ id: 'remote', url: image.src, alt: 'Custom wallpaper' });
      setUrl('');
    } catch {
      onError('Unable to load that image. Check the URL or upload a photo.');
    } finally {
      setLoading(false);
    }
  }

  const handleImageChange = async (event) => {
    onError('');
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
    <Modal title="Wallpapers" onClose={onClose} className="gallery">
      <div className="scenes">
        {SCENES.map((scene) => (
          <button key={scene.id} style={{ background: scene.background }} disabled={loading}
            aria-pressed={activeScene.id === scene.id} onClick={() => select(scene)}>
            {scene.url && <img src={scene.url} alt="" />}
            <span>
              <b>{scene.alt}<small><Music2 size={11} aria-hidden="true" />{trackForScene(scene).label}</small></b>
              {activeScene.id === scene.id && <Check size={17} />}
            </span>
          </button>
        ))}
      </div>
      <label className="setting-row">Wallpaper blur
        <input type="range" className="slider" min="0" max="24" value={blurLevel}
          style={{ '--fill': `${(blurLevel / 24) * 100}%` }} onChange={(event) => setBlurLevel(event.target.value)} />
        <output>{blurLevel}px</output>
      </label>
      {activeScene.effect && (
        <label className="setting-row">{EFFECT_LABELS[activeScene.effect]}
          <input type="checkbox" checked={showEffects} onChange={(event) => setShowEffects(event.target.checked)} />
        </label>
      )}
      <h3>Custom wallpaper</h3>
      <form className="url-row" onSubmit={applyUrl}>
        <input required type="url" placeholder="https://…" aria-label="Image URL" value={url}
          onChange={(event) => { setUrl(event.target.value); onError(''); }} />
        <button disabled={loading} className="primary">{loading ? 'Loading…' : 'Apply'}</button>
      </form>
      <label className="soft upload"><Upload size={16} />Upload photos
        <input type="file" accept="image/*" multiple onChange={handleImageChange} disabled={loading} />
      </label>
      {error && <p role="alert">{error}</p>}
      <div className="photos">
        {customBackgrounds.map((photo) => (
          <div key={photo.id}>
            <button aria-pressed={activeScene.url === photo.dataUrl}
              onClick={() => { onCustomBackgroundChange(photo.dataUrl); onModeChange('custom'); }}>
              <img src={photo.dataUrl} alt={photo.name} />
            </button>
            <button className="icon" aria-label={`Remove ${photo.name}`} onClick={() => removeCustomBackground(photo)}>
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
    </Modal>
  );
}
