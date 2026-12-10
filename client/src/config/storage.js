import {
  createStarterTasks,
  DEFAULT_SETTINGS,
  getDateKey,
  normalizeTrack,
  PERSONAS,
  STORAGE_KEYS,
} from './constants.js';

function readJson(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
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
    pianoTrack: normalizeTrack(saved?.pianoTrack || localStorage.getItem(STORAGE_KEYS.pianoTrack)),
    pianoVolume: readVolume(saved?.pianoVolume),
  };
}

function readVolume(savedVolume) {
  const storedVolume = localStorage.getItem(STORAGE_KEYS.pianoVolume);
  const volume = Number(storedVolume ?? savedVolume ?? DEFAULT_SETTINGS.pianoVolume);
  return Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : DEFAULT_SETTINGS.pianoVolume;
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
  return localStorage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark';
}

export function loadPersona() {
  const saved = localStorage.getItem(STORAGE_KEYS.persona);
  return PERSONAS.some(({ value }) => value === saved) ? saved : 'classic';
}

export function loadSoundEnabled() {
  return localStorage.getItem(STORAGE_KEYS.soundEnabled) !== 'false';
}
