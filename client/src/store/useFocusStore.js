import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  createStarterTasks,
  DEFAULT_SETTINGS,
  getDateKey,
  TASK_CATEGORIES,
} from '../config/constants.js';
import {
  loadPersona,
  loadSettings,
  loadSoundEnabled,
  loadStats,
  loadTasks,
  loadTheme,
} from '../config/storage.js';
import { DEFAULT_WALLPAPER } from '../config/wallpapers.js';

const DEFAULT_DAILY_GOAL = 120;
const DEFAULT_BLUR_LEVEL = 20;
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
  const savedBlurValue = localStorage.getItem('focusflow_blur_level');
  const savedBlurVersion = localStorage.getItem('focusflow_blur_level_version');
  const savedBlur = Number(localStorage.getItem('focusflow_blur_level'));
  const blurNeedsUpgrade = savedBlurVersion !== BLUR_PREFERENCE_VERSION
    && (savedBlurValue === null || savedBlur === 14);
  return {
    tasks: loadTasks(),
    stats: loadInitialStats(),
    settings: loadSettings(),
    theme: loadTheme(),
    persona: loadPersona(),
    soundEnabled: loadSoundEnabled(),
    activeTaskId: null,
    dailyGoalMinutes: DEFAULT_DAILY_GOAL,
    showQuote: true,
    showTimerRing: true,
    visualTheme: 'classic-noir',
    backdropMode: ['wallpaper', 'minimal', 'blur', 'custom'].includes(
      localStorage.getItem('focusflow_backdrop_mode'),
    ) ? localStorage.getItem('focusflow_backdrop_mode') : 'wallpaper',
    selectedWallpaper: DEFAULT_WALLPAPER,
    blurLevel: blurNeedsUpgrade
      ? DEFAULT_BLUR_LEVEL
      : Number.isFinite(savedBlur) ? Math.min(24, Math.max(0, savedBlur)) : DEFAULT_BLUR_LEVEL,
    customBackground: '',
    mixerVolumes: {
      brownNoise: 0.18,
      softRain: 0,
      lofiBeats: 0,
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
  recordPomodoro: (minutes, taskId) => set((state) => {
    const today = getDateKey();
    const stats = normalizeStats(state.stats);
    const task = state.tasks.find((item) => item.id === taskId);
    const category = TASK_CATEGORIES.includes(task?.category) ? task.category : 'Other';
    const existing = stats.history.find((entry) => entry.date === today) || {
      date: today,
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
      ...stats.history.filter((entry) => entry.date !== today),
      nextEntry,
    ].slice(-MAX_HISTORY_DAYS);
    const currentStreak = stats.lastFocusDate === today
      ? stats.currentStreak
      : stats.lastFocusDate === getYesterdayKey()
        ? stats.currentStreak + 1
        : 1;

    return {
      stats: {
        ...stats,
        date: today,
        sessionsCompleted: stats.sessionsCompleted + 1,
        totalFocusMinutes: stats.totalFocusMinutes + minutes,
        currentStreak,
        lastFocusDate: today,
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
  version: 1,
  storage: createJSONStorage(() => localStorage),
  partialize: (state) => ({
    tasks: state.tasks,
    stats: state.stats,
    settings: state.settings,
    theme: state.theme,
    persona: state.persona,
    soundEnabled: state.soundEnabled,
    activeTaskId: state.activeTaskId,
    dailyGoalMinutes: state.dailyGoalMinutes,
    showQuote: state.showQuote,
    showTimerRing: state.showTimerRing,
    visualTheme: state.visualTheme,
    backdropMode: state.backdropMode,
    selectedWallpaper: state.selectedWallpaper,
    blurLevel: state.blurLevel,
    customBackground: state.customBackground,
    mixerVolumes: state.mixerVolumes,
  }),
  migrate: (persistedState) => ({
    ...createInitialState(),
    ...omitLegacyTimerStyle(persistedState),
    settings: { ...DEFAULT_SETTINGS, ...persistedState?.settings },
    stats: normalizeStats(persistedState?.stats),
    tasks: Array.isArray(persistedState?.tasks) ? persistedState.tasks : createStarterTasks(),
    customBackground: validBackground(persistedState?.customBackground),
    selectedWallpaper: validWallpaper(persistedState?.selectedWallpaper) || DEFAULT_WALLPAPER,
  }),
  merge: (persistedState, currentState) => ({
    ...currentState,
    ...omitLegacyTimerStyle(persistedState),
    settings: { ...currentState.settings, ...persistedState?.settings },
    stats: normalizeStats(persistedState?.stats ?? currentState.stats),
    tasks: Array.isArray(persistedState?.tasks) ? persistedState.tasks : currentState.tasks,
    selectedWallpaper: validWallpaper(persistedState?.selectedWallpaper) || currentState.selectedWallpaper,
    mixerVolumes: {
      ...currentState.mixerVolumes,
      ...persistedState?.mixerVolumes,
    },
    customBackground: validBackground(persistedState?.customBackground),
  }),
}));
