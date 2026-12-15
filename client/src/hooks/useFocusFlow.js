import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  formatTime,
  getModeTitle,
  normalizeTrack,
  TIMER_MODES,
} from '../config/constants.js';
import { applyThemeTokens, applyVisualTheme, getTheme, resolvePersona } from '../config/themes.js';
import { useFocusStore } from '../store/useFocusStore.js';
import { useAudioEngine } from './useAudioEngine.js';
import { useConfetti } from './useConfetti.js';
import { useToasts } from './useToasts.js';

function getDuration(mode, settings) {
  const minutes = mode === 'shortBreak'
    ? settings.shortBreak
    : mode === 'longBreak'
      ? settings.longBreak
      : settings.pomodoro;
  return minutes * 60;
}

function clampSetting(value, minimum, maximum, fallback) {
  const parsed = Number.parseInt(value, 10);
  return Math.max(minimum, Math.min(maximum, Number.isNaN(parsed) ? fallback : parsed));
}

function createTaskId() {
  return window.crypto?.randomUUID?.()
    || `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

export function useFocusFlow() {
  const settings = useFocusStore((state) => state.settings);
  const setSettings = useFocusStore((state) => state.setSettings);
  const tasks = useFocusStore((state) => state.tasks);
  const setTasks = useFocusStore((state) => state.setTasks);
  const stats = useFocusStore((state) => state.stats);
  const setTheme = useFocusStore((state) => state.setTheme);
  const theme = useFocusStore((state) => state.theme);
  const setPersona = useFocusStore((state) => state.setPersona);
  const persona = useFocusStore((state) => state.persona);
  const setSoundEnabled = useFocusStore((state) => state.setSoundEnabled);
  const soundEnabled = useFocusStore((state) => state.soundEnabled);
  const activeTaskId = useFocusStore((state) => state.activeTaskId);
  const setActiveTaskId = useFocusStore((state) => state.setActiveTaskId);
  const visualTheme = useFocusStore((state) => state.visualTheme);
  const recordPomodoro = useFocusStore((state) => state.recordPomodoro);
  const refreshDailyStats = useFocusStore((state) => state.refreshDailyStats);
  const [mode, setMode] = useState('pomodoro');
  const [totalDuration, setTotalDuration] = useState(() => getDuration('pomodoro', settings));
  const [timeRemaining, setTimeRemaining] = useState(() => getDuration('pomodoro', settings));
  const [isRunning, setIsRunning] = useState(false);
  const [focusCompletionPulse, setFocusCompletionPulse] = useState(0);
  const [filter, setFilter] = useState('all');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { toasts, notify, dismiss } = useToasts();
  const { canvasRef, burst } = useConfetti();
  const audio = useAudioEngine(soundEnabled);
  const completeSessionRef = useRef(null);
  const timeRemainingRef = useRef(timeRemaining);

  useEffect(() => {
    timeRemainingRef.current = timeRemaining;
  }, [timeRemaining]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    applyThemeTokens(persona);
    applyVisualTheme(visualTheme);
    refreshDailyStats();
  }, [persona, refreshDailyStats, theme, visualTheme]);

  useEffect(() => {
    document.title = `(${formatTime(timeRemaining)}) ${getModeTitle(mode)} — FocusFlow`;
  }, [mode, timeRemaining]);

  const switchMode = useCallback((nextMode, autoStart = false) => {
    if (!TIMER_MODES.includes(nextMode)) return;
    const duration = getDuration(nextMode, settings);
    setIsRunning(false);
    setMode(nextMode);
    setTotalDuration(duration);
    setTimeRemaining(duration);
    if (autoStart) setIsRunning(true);
  }, [settings]);

  const handleSessionComplete = useCallback(() => {
    audio.playBellChime();
    burst(80);

    if (mode === 'pomodoro') {
      setFocusCompletionPulse((current) => current + 1);
      recordPomodoro(settings.pomodoro, activeTaskId);

      notify('Pomodoro session completed! Time for a breath');
      const nextMode = (stats.sessionsCompleted + 1) % 4 === 0 ? 'longBreak' : 'shortBreak';
      switchMode(nextMode, settings.autoStartBreaks);
      return;
    }

    notify('Break is over! Ready to return to flow?');
    switchMode('pomodoro', settings.autoStartPomodoros);
  }, [activeTaskId, audio, burst, mode, notify, recordPomodoro, settings, stats, switchMode]);

  completeSessionRef.current = handleSessionComplete;

  useEffect(() => {
    if (!isRunning) return undefined;
    let lastTick = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const elapsedSeconds = (now - lastTick) / 1000;
      lastTick = now;
      const nextRemaining = timeRemainingRef.current - elapsedSeconds;
      timeRemainingRef.current = Math.max(0, nextRemaining);
      setTimeRemaining(timeRemainingRef.current);
      if (nextRemaining <= 0) {
        window.clearInterval(interval);
        setIsRunning(false);
        completeSessionRef.current?.();
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [isRunning]);

  const startTimer = useCallback(() => {
    if (isRunning) return;
    audio.getContext();
    audio.playTick();
    setIsRunning(true);
  }, [audio, isRunning]);

  const pauseTimer = useCallback(() => setIsRunning(false), []);

  const toggleTimer = useCallback((currentlyRunning = isRunning) => {
    if (currentlyRunning) pauseTimer();
    else startTimer();
  }, [isRunning, pauseTimer, startTimer]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    audio.playTick();
    setTimeRemaining(totalDuration);
    notify('Timer reset');
  }, [audio, notify, totalDuration]);

  const skipTimer = useCallback(() => {
    const nextMode = mode === 'pomodoro'
      ? (stats.sessionsCompleted + 1) % 4 === 0 ? 'longBreak' : 'shortBreak'
      : 'pomodoro';
    audio.playTick();
    switchMode(nextMode);
  }, [audio, mode, stats.sessionsCompleted, switchMode]);

  const addTask = useCallback((title, category, priority) => {
    const cleanedTitle = title.trim();
    if (!cleanedTitle) return false;
    setTasks((current) => [{
      id: createTaskId(),
      title: cleanedTitle,
      category,
      priority,
      completed: false,
      pomodoroCount: 0,
      createdAt: Date.now(),
    }, ...current]);
    setFilter('all');
    audio.playTick();
    notify('Task added to list');
    return true;
  }, [audio, notify]);

  const toggleTaskCompletion = useCallback((taskId) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const willComplete = !task.completed;
    setTasks((current) => current.map((item) => (
      item.id === taskId ? { ...item, completed: willComplete } : item
    )));
    audio.playTick();

    if (willComplete) {
      notify(`Completed "${task.title}"`);
      const remainingActive = tasks.filter((item) => item.id !== taskId && !item.completed).length;
      if (remainingActive === 0 && tasks.length > 0) {
        burst(90);
        notify('All tasks completed today');
      }
    }
  }, [audio, burst, notify, tasks]);

  const deleteTask = useCallback((taskId) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    setTasks((current) => current.filter((item) => item.id !== taskId));
    if (activeTaskId === taskId) setActiveTaskId(null);
    notify(`Deleted "${task.title}"`);
  }, [activeTaskId, notify, tasks]);

  const setActiveFocusTask = useCallback((taskId) => {
    if (activeTaskId === taskId) {
      setActiveTaskId(null);
      notify('Unlinked task from timer');
      return;
    }
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    setActiveTaskId(taskId);
    notify(`Now focusing on: "${task.title}"`);
  }, [activeTaskId, notify, tasks]);

  const setCurrentDuration = useCallback((minutes) => {
    const settingKey = mode === 'shortBreak'
      ? 'shortBreak'
      : mode === 'longBreak'
        ? 'longBreak'
        : 'pomodoro';
    const maximum = settingKey === 'pomodoro' ? 90 : settingKey === 'shortBreak' ? 30 : 60;
    const durationMinutes = clampSetting(minutes, 1, maximum, settings[settingKey]);
    setSettings({ [settingKey]: durationMinutes });
    if (!isRunning) {
      const duration = durationMinutes * 60;
      setTotalDuration(duration);
      setTimeRemaining(duration);
    }
    notify(`Timer set to ${durationMinutes} minutes`);
  }, [isRunning, mode, notify, setSettings, settings]);

  const moveTask = useCallback((taskId, direction) => {
    setTasks((current) => {
      const index = current.findIndex((task) => task.id === taskId);
      const nextIndex = index + direction;
      if (index === -1 || nextIndex < 0 || nextIndex >= current.length) return current;
      const reordered = [...current];
      [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
      return reordered;
    });
  }, []);

  const moveTaskTo = useCallback((taskId, targetTaskId) => {
    if (taskId === targetTaskId) return;
    setTasks((current) => {
      const fromIndex = current.findIndex((task) => task.id === taskId);
      const targetIndex = current.findIndex((task) => task.id === targetTaskId);
      if (fromIndex === -1 || targetIndex === -1) return current;
      const reordered = [...current];
      const [movedTask] = reordered.splice(fromIndex, 1);
      reordered.splice(targetIndex, 0, movedTask);
      return reordered;
    });
  }, []);

  const clearCompletedTasks = useCallback(() => {
    const completedCount = tasks.filter((task) => task.completed).length;
    if (completedCount === 0) {
      notify('No completed tasks to clear');
      return;
    }
    if (tasks.some((task) => task.id === activeTaskId && task.completed)) {
      setActiveTaskId(null);
    }
    setTasks((current) => current.filter((task) => !task.completed));
    audio.playTick();
    notify(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`);
  }, [activeTaskId, audio, notify, tasks]);

  const changeFilter = useCallback((nextFilter) => {
    setFilter(nextFilter);
    audio.playTick();
  }, [audio]);

  const changeMode = useCallback((nextMode) => {
    if (nextMode === mode) return;
    audio.playTick();
    switchMode(nextMode);
  }, [audio, mode, switchMode]);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    audio.playTick();
    notify(`Switched to ${nextTheme === 'dark' ? 'Cozy Dark' : 'Warm Soft Light'} mode`);
  }, [audio, notify, theme]);

  const changePersona = useCallback((nextPersona) => {
    const nextTheme = getTheme(nextPersona);
    if (!nextTheme) return;
    setPersona(resolvePersona(nextPersona));
    setTheme(nextTheme.preferredTheme);
    notify(`Focus persona changed to ${nextTheme.label}`);
  }, [notify]);

  const toggleSound = useCallback(() => {
    if (soundEnabled) audio.playTick();
    setSoundEnabled(!soundEnabled);
    notify(soundEnabled ? 'Sound effects muted' : 'Sound effects enabled');
  }, [audio, notify, soundEnabled]);

  const applySettings = useCallback((draft) => {
    const nextSettings = {
      ...settings,
      pomodoro: clampSetting(draft.pomodoro, 1, 90, DEFAULT_SETTINGS.pomodoro),
      shortBreak: clampSetting(draft.shortBreak, 1, 30, DEFAULT_SETTINGS.shortBreak),
      longBreak: clampSetting(draft.longBreak, 1, 60, DEFAULT_SETTINGS.longBreak),
      autoStartBreaks: Boolean(draft.autoStartBreaks),
      autoStartPomodoros: Boolean(draft.autoStartPomodoros),
      pianoTrack: normalizeTrack(draft.pianoTrack || settings.pianoTrack),
      pianoVolume: Math.min(1, Math.max(0, Number(draft.pianoVolume ?? settings.pianoVolume))),
    };
    setSettings(nextSettings);
    if (!isRunning) {
      const duration = getDuration(mode, nextSettings);
      setTotalDuration(duration);
      setTimeRemaining(duration);
    }
    setSettingsOpen(false);
    notify('Settings saved successfully');
  }, [isRunning, mode, notify, settings]);

  const setPianoTrack = useCallback((track) => {
    setSettings((current) => ({ ...current, pianoTrack: track }));
    notify('Piano track updated');
  }, [notify]);

  const setPianoVolume = useCallback((volume) => {
    const nextVolume = Math.min(1, Math.max(0, Number(volume)));
    setSettings((current) => ({ ...current, pianoVolume: nextVolume }));
  }, []);

  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  const testChime = useCallback(() => {
    audio.playBellChime();
    notify('Testing Tibetan singing bowl chime');
  }, [audio, notify]);

  const taskInFocus = tasks.find((task) => task.id === activeTaskId) || null;

  return {
    activeTaskId,
    addTask,
    applySettings,
    changeFilter,
    changeMode,
    changePersona,
    clearCompletedTasks,
    closeSettings,
    deleteTask,
    dismissToast: dismiss,
    filter,
    focusCompletionPulse,
    isRunning,
    mode,
    moveTask,
    moveTaskTo,
    notify,
    openSettings,
    persona,
    resetTimer,
    setCurrentDuration,
    setActiveFocusTask,
    setPianoTrack,
    setPianoVolume,
    settings,
    settingsOpen,
    skipTimer,
    soundEnabled,
    stats,
    taskInFocus,
    tasks,
    testChime,
    theme,
    timeRemaining,
    toggleTaskCompletion,
    toggleSound,
    toggleTheme,
    toggleTimer,
    toasts,
    totalDuration,
    canvasRef,
  };
}
