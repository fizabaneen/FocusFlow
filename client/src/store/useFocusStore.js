import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  DEFAULT_SETTINGS,
  getDateKey,
  TASK_CATEGORIES,
} from '../config/constants.js';
import {
  storage,
  loadPersona,
  loadSettings,
  loadSoundEnabled,
  loadStats,
  loadTasks,
  loadTheme,
} from '../config/storage.js';
import { DEFAULT_WALLPAPER, SCENES } from '../config/wallpapers.js';

const DEFAULT_DAILY_GOAL = 120;
const DEFAULT_BLUR_LEVEL = 0;
const BLUR_PREFERENCE_VERSION = '2';
const MAX_HISTORY_DAYS = 365;
const MAX_BACKGROUND_LENGTH = 1_800_000;

function getYesterdayKey() {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return getDateKey(date);
}

function emptyStats() {
  return {
    date: getDateKey(),
    sessionsCompleted: 0,
    shortBreaksCompleted: 0,
    longBreaksCompleted: 0,
    totalFocusMinutes: 0,
    currentStreak: 0,
    lastFocusDate: null,
    history: [],
  };
}

function loadInitialStats() {
  const legacy = loadStats();
  const history = legacy.totalFocusMinutes > 0
    ? [{
      date: legacy.date,
      minutes: legacy.totalFocusMinutes,
      sessions: legacy.sessionsCompleted,
      categories: {},
    }]
    : [];
  return {
    ...emptyStats(),
    ...legacy,
    currentStreak: history.length ? 1 : 0,
    lastFocusDate: history.length ? legacy.date : null,
    history,
  };
}

function normalizeStats(stats) {
  const current = stats && typeof stats === 'object' ? stats : emptyStats();
  const history = Array.isArray(current.history)
    ? current.history.filter((entry) => (
      typeof entry?.date === 'string'
      && Number.isFinite(Number(entry.minutes))
      && Number(entry.minutes) >= 0
    )).map((entry) => ({
      ...entry,
      minutes: Math.max(0, Number(entry.minutes) || 0),
      sessions: Math.max(0, Number(entry.sessions) || 0),
      categories: entry.categories && typeof entry.categories === 'object'
        ? Object.fromEntries(Object.entries(entry.categories).map(([category, minutes]) => [
          category,
          Math.max(0, Number(minutes) || 0),
        ]))
        : {},
    })).slice(-MAX_HISTORY_DAYS)
    : [];
  const todayStats = current.date === getDateKey() ? current : emptyStats();
  const lastFocusDate = typeof current.lastFocusDate === 'string' ? current.lastFocusDate : null;
  return {
    ...todayStats,
    sessionsCompleted: Math.max(0, Number(todayStats.sessionsCompleted) || 0),
    shortBreaksCompleted: Math.max(0, Number(todayStats.shortBreaksCompleted) || 0),
    longBreaksCompleted: Math.max(0, Number(todayStats.longBreaksCompleted) || 0),
    totalFocusMinutes: Math.max(0, Number(todayStats.totalFocusMinutes) || 0),
    currentStreak: [getDateKey(), getYesterdayKey()].includes(lastFocusDate)
      ? Math.max(0, Number(current.currentStreak) || 0)
      : 0,
    lastFocusDate,
    history,
  };
}

function validBackground(value) {
  return typeof value === 'string'
    && value.startsWith('data:image/')
    && value.length <= MAX_BACKGROUND_LENGTH
    ? value
    : '';
}

function validWallpaper(value) {
  const scene = SCENES.find((item) => item.id === value?.id);
  if (scene) return scene;
  if (
    !value
    || typeof value.id !== 'string'
    || typeof value.url !== 'string'
    || !value.url.startsWith('https://')
  ) {
    return null;
  }
  return {
    id: value.id,
    url: value.url,
    alt: typeof value.alt === 'string' ? value.alt : 'Focus wallpaper',
  };
}

function setValue(key, value) {
  return typeof value === 'function' ? value(key) : value;
}

function omitLegacyTimerStyle(state) {
  const cleanState = { ...state };
  delete cleanState.timerStyle;
  return cleanState;
}

function createInitialState() {
  const savedBlurValue = storage.getItem('focusflow_blur_level');
  const savedBlurVersion = storage.getItem('focusflow_blur_level_version');
  const savedBlur = Number(storage.getItem('focusflow_blur_level'));
  const blurNeedsUpgrade = savedBlurVersion !== BLUR_PREFERENCE_VERSION
    && (savedBlurValue === null || savedBlur === 14);
  return {
    tasks: loadTasks(),
    sessions: [],
    stats: loadInitialStats(),
    settings: loadSettings(),
    theme: loadTheme(),
    persona: loadPersona(),
    soundEnabled: loadSoundEnabled(),
    activeTaskId: null,
    dailyGoalMinutes: DEFAULT_DAILY_GOAL,
    showQuote: true,
    showSnow: true,
    showTimerRing: true,
    visualTheme: 'classic-noir',
    backdropMode: ['wallpaper', 'minimal', 'blur', 'custom'].includes(
      storage.getItem('focusflow_backdrop_mode'),
    ) ? storage.getItem('focusflow_backdrop_mode') : 'wallpaper',
    selectedWallpaper: DEFAULT_WALLPAPER,
    blurLevel: blurNeedsUpgrade
      ? DEFAULT_BLUR_LEVEL
      : Number.isFinite(savedBlur) ? Math.min(24, Math.max(0, savedBlur)) : DEFAULT_BLUR_LEVEL,
    customBackground: '',
    mixerVolumes: {
      deepFocus: 0.25,
      brownNoise: 0.18,
      softRain: 0.35,
      lofiBeats: 0.45,
    },
  };
}

export const useFocusStore = create(persist((set) => ({
  ...createInitialState(),

  setTasks: (update) => set((state) => ({
    tasks: setValue(state.tasks, update),
  })),
  setSettings: (update) => set((state) => ({
    settings: { ...state.settings, ...setValue(state.settings, update) },
  })),
  setStats: (update) => set((state) => ({
    stats: normalizeStats(setValue(state.stats, update)),
  })),
  setTheme: (theme) => set({ theme }),
  setPersona: (persona) => set({ persona }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setActiveTaskId: (activeTaskId) => set({ activeTaskId }),
  setDailyGoalMinutes: (minutes) => set({
    dailyGoalMinutes: Math.min(1440, Math.max(15, Number(minutes) || DEFAULT_DAILY_GOAL)),
  }),
  setShowQuote: (showQuote) => set({ showQuote: Boolean(showQuote) }),
  setShowSnow: (showSnow) => set({ showSnow: Boolean(showSnow) }),
  setShowTimerRing: (showTimerRing) => set({ showTimerRing: Boolean(showTimerRing) }),
  setVisualTheme: (visualTheme) => set({ visualTheme }),
  setBackdropMode: (backdropMode) => set({ backdropMode }),
  setSelectedWallpaper: (selectedWallpaper) => set({
    selectedWallpaper: validWallpaper(selectedWallpaper),
  }),
  setBlurLevel: (blurLevel) => set({
    blurLevel: Math.min(24, Math.max(0, Number(blurLevel) || 0)),
  }),
  setCustomBackground: (customBackground) => set({
    customBackground: validBackground(customBackground),
  }),
  setMixerVolume: (track, volume) => set((state) => ({
    mixerVolumes: {
      ...state.mixerVolumes,
      [track]: Math.min(1, Math.max(0, Number(volume) || 0)),
    },
  })),
  refreshDailyStats: () => set((state) => ({
    stats: normalizeStats(state.stats),
  })),
  markSynced: (id) => set((state) => ({
    sessions: state.sessions.map((item) => item.id === id ? { ...item, synced: true } : item),
  })),
  recordPomodoro: (minutes, taskId, id, completedAt) => set((state) => {
    if (state.sessions.some((session) => session.id === id)) return state;
    const completed = new Date(completedAt);
    const sessionDay = getDateKey(completed);
    const stats = normalizeStats(state.stats);
    const task = state.tasks.find((item) => item.id === taskId);
    const category = TASK_CATEGORIES.includes(task?.category) ? task.category : 'Other';
    const existing = stats.history.find((entry) => entry.date === sessionDay) || {
      date: sessionDay,
      minutes: 0,
      sessions: 0,
      categories: {},
    };
    const nextEntry = {
      ...existing,
      minutes: existing.minutes + minutes,
      sessions: existing.sessions + 1,
      categories: {
        ...existing.categories,
        [category]: (existing.categories?.[category] || 0) + minutes,
      },
    };
    const history = [
      ...stats.history.filter((entry) => entry.date !== sessionDay),
      nextEntry,
    ].sort((a, b) => a.date.localeCompare(b.date)).slice(-MAX_HISTORY_DAYS);
    const lastFocusDate = history.at(-1).date;
    const isToday = sessionDay === getDateKey();
    const days = new Set(history.map((entry) => entry.date));
    let currentStreak = 0;
    if ([getDateKey(), getYesterdayKey()].includes(lastFocusDate)) {
      const cursor = new Date(lastFocusDate + 'T12:00:00');
      while (days.has(getDateKey(cursor))) {
        currentStreak += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
      if (stats.lastFocusDate === lastFocusDate) currentStreak = Math.max(currentStreak, stats.currentStreak);
      else if (isToday && stats.lastFocusDate === getYesterdayKey()) {
        currentStreak = Math.max(currentStreak, stats.currentStreak + 1);
      }
    }

    return {
      sessions: [
        ...state.sessions.filter((item) => !item.synced || Date.parse(item.completedAt) > Date.now() - 365 * 86400000),
        { id, minutes, completedAt, category, taskId, synced: false },
      ],
      stats: {
        ...stats,
        sessionsCompleted: stats.sessionsCompleted + (isToday ? 1 : 0),
        totalFocusMinutes: stats.totalFocusMinutes + (isToday ? minutes : 0),
        currentStreak,
        lastFocusDate,
        history,
      },
      tasks: task
        ? state.tasks.map((item) => (
          item.id === taskId
            ? {
              ...item,
              pomodoroCount: (item.pomodoroCount || 0) + 1,
              focusMinutes: (Number(item.focusMinutes) || 0) + minutes,
            }
            : item
        ))
        : state.tasks,
    };
  }),
  recordBreak: (mode) => set((state) => {
    if (mode !== 'shortBreak' && mode !== 'longBreak') return {};
    const stats = normalizeStats(state.stats);
    const key = mode === 'shortBreak' ? 'shortBreaksCompleted' : 'longBreaksCompleted';
    return { stats: { ...stats, [key]: stats[key] + 1 } };
  }),
}), {
  name: 'focusflow-state',
  version: 2,
  storage: createJSONStorage(() => storage),
  partialize: (state) => ({
    tasks: state.tasks,
    sessions: state.sessions,
    stats: state.stats,
    settings: state.settings,
    theme: state.theme,
    persona: state.persona,
    soundEnabled: state.soundEnabled,
    activeTaskId: state.activeTaskId,
    dailyGoalMinutes: state.dailyGoalMinutes,
    showQuote: state.showQuote,
    showSnow: state.showSnow,
    showTimerRing: state.showTimerRing,
    visualTheme: state.visualTheme,
    backdropMode: state.backdropMode,
    selectedWallpaper: state.selectedWallpaper,
    blurLevel: state.blurLevel,
    customBackground: state.customBackground,
    mixerVolumes: state.mixerVolumes,
  }),
  migrate: (persistedState) => {
    const previous = omitLegacyTimerStyle(persistedState);
    const { pomodoro, shortBreak, longBreak } = previous.settings || {};
    const legacyDefaults = pomodoro === 25 && shortBreak === 5 && longBreak === 15;
    if (legacyDefaults) {
      previous.settings = {
        ...previous.settings,
        pomodoro: DEFAULT_SETTINGS.pomodoro,
        shortBreak: DEFAULT_SETTINGS.shortBreak,
        longBreak: DEFAULT_SETTINGS.longBreak,
      };
    }
    if (previous.selectedWallpaper?.id === 'night-sky') {
      previous.selectedWallpaper = DEFAULT_WALLPAPER;
      if (previous.blurLevel === 20) previous.blurLevel = DEFAULT_BLUR_LEVEL;
    }
    return previous;
  },
  merge: (persistedState, currentState) => ({
    ...currentState,
    ...omitLegacyTimerStyle(persistedState),
    settings: { ...currentState.settings, ...persistedState?.settings },
    stats: normalizeStats(persistedState?.stats ?? currentState.stats),
    sessions: Array.isArray(persistedState?.sessions)
      ? persistedState.sessions.filter((item) => item?.id && item.completedAt && Number.isInteger(item.minutes))
      : [],
    tasks: Array.isArray(persistedState?.tasks) ? persistedState.tasks : currentState.tasks,
    selectedWallpaper: validWallpaper(persistedState?.selectedWallpaper) || currentState.selectedWallpaper,
    mixerVolumes: {
      ...currentState.mixerVolumes,
      ...persistedState?.mixerVolumes,
    },
    customBackground: validBackground(persistedState?.customBackground),
  }),
}));
