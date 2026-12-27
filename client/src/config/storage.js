import {
  createStarterTasks,
  DEFAULT_SETTINGS,
  getDateKey,
  STORAGE_KEYS,
} from './constants.js';
import { resolvePersona } from './themes.js';

const memory = new Map();

export const storage = {
  getItem(key) {
    if (memory.has(key)) return memory.get(key);
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
      memory.delete(key);
    } catch {
      memory.set(key, value);
      window.dispatchEvent(new Event('focusflow-storage-full'));
    }
  },
  removeItem(key) {
    memory.delete(key);
    try {
      localStorage.removeItem(key);
    } catch {
      window.dispatchEvent(new Event('focusflow-storage-full'));
    }
  },
};

export function createId() {
  if (window.crypto.randomUUID) return window.crypto.randomUUID();
  const bytes = window.crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(bytes, (byte, i) =>
    ([4, 6, 8, 10].includes(i) ? '-' : '') + byte.toString(16).padStart(2, '0')).join('');
}

function readJson(key, fallback) {
  try {
    const stored = storage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function loadTasks() {
  const saved = readJson(STORAGE_KEYS.tasks, null);
  return Array.isArray(saved) ? saved : createStarterTasks();
}

export function loadSettings() {
  const saved = readJson(STORAGE_KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
  };
}

export function loadStats() {
  const saved = readJson(STORAGE_KEYS.stats, null);
  if (saved?.date !== getDateKey()) {
    return { sessionsCompleted: 0, totalFocusMinutes: 0, date: getDateKey() };
  }
  return {
    sessionsCompleted: Math.max(0, Number(saved.sessionsCompleted) || 0),
    totalFocusMinutes: Math.max(0, Number(saved.totalFocusMinutes) || 0),
    date: getDateKey(),
  };
}

export function loadTheme() {
  return storage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark';
}

export function loadPersona() {
  const saved = storage.getItem(STORAGE_KEYS.persona);
  return resolvePersona(saved);
}

export function loadSoundEnabled() {
  return storage.getItem(STORAGE_KEYS.soundEnabled) !== 'false';
}
