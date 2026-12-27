import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  formatTime,
  getModeTitle,
  TIMER_MODES,
} from '../config/constants.js';
import { storage, createId } from '../config/storage.js';
import { restoreTasks } from '../config/tasks.js';
import { useDeadline } from './useDeadline.js';
import { useSessionSync } from './useSessionSync.js';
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

const TIMER_STORAGE_KEY = 'focusflow-active-timer';

function readTimerSnapshot(settings) {
  const defaultDuration = getDuration('pomodoro', settings);
  try {
    const saved = JSON.parse(storage.getItem(TIMER_STORAGE_KEY) || 'null');
    if (
      !saved
      || !TIMER_MODES.includes(saved.mode)
      || !Number.isFinite(saved.totalDuration)
      || saved.totalDuration <= 0 || saved.totalDuration > 10800 || saved.totalDuration % 60 !== 0
      || !Number.isFinite(saved.remaining)
      || (saved.running && !Number.isFinite(new Date(saved.deadline).getTime()))
    ) {
      return {
        mode: 'pomodoro',
        totalDuration: defaultDuration,
        remaining: defaultDuration,
        running: false,
        deadline: null,
      };
    }

    if (!saved.running && saved.remaining === saved.totalDuration) {
      const duration = getDuration(saved.mode, settings);
      if (saved.totalDuration < duration) {
        return { mode: saved.mode, totalDuration: duration, remaining: duration, running: false, deadline: null };
      }
    }

    const deadline = Number.isFinite(saved.deadline) ? saved.deadline : null;
    const remaining = saved.running && deadline
      ? Math.max(0, (deadline - Date.now()) / 1000)
      : Math.max(0, saved.remaining);
    return {
      id: saved.id,
      mode: saved.mode,
      totalDuration: saved.totalDuration,
      remaining,
      running: Boolean(saved.running && deadline),
      deadline: saved.running ? deadline : null,
    };
  } catch (error) {
    console.warn('Unable to restore the saved FocusFlow timer:', error);
    return {
      mode: 'pomodoro',
      totalDuration: defaultDuration,
      remaining: defaultDuration,
      running: false,
      deadline: null,
    };
  }
}

function writeTimerSnapshot(snapshot) {
  try {
    storage.setItem(TIMER_STORAGE_KEY, JSON.stringify(snapshot));
  } catch (error) {
    console.warn('Unable to save the FocusFlow timer:', error);
  }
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
  const recordBreak = useFocusStore((state) => state.recordBreak);
  const dailyGoalMinutes = useFocusStore((state) => state.dailyGoalMinutes);
  const refreshDailyStats = useFocusStore((state) => state.refreshDailyStats);
  const [restoredTimer] = useState(() => readTimerSnapshot(settings));
  const [sessionId, setSessionId] = useState(() => restoredTimer.id || createId());
  const [mode, setMode] = useState(restoredTimer.mode);
  const [totalDuration, setTotalDuration] = useState(restoredTimer.totalDuration);
  const [timeRemaining, setTimeRemaining] = useState(restoredTimer.remaining);
  const [isRunning, setIsRunning] = useState(restoredTimer.running);
  const [focusCompletionPulse, setFocusCompletionPulse] = useState(0);
  const [filter, setFilter] = useState('all');
  const { toasts, notify, dismiss } = useToasts();
  const { canvasRef, burst } = useConfetti();
  const audio = useAudioEngine(soundEnabled);
  useSessionSync(notify);
  const timeRemainingRef = useRef(timeRemaining);
  const timerDeadlineRef = useRef(restoredTimer.deadline);

  useEffect(() => {
    let day = new Date().toDateString();
    function refresh() {
      const current = new Date().toDateString();
      if (current !== day) {
        day = current;
        refreshDailyStats();
      }
    }
    const interval = window.setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [refreshDailyStats]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    applyThemeTokens(persona);
    applyVisualTheme(visualTheme);
    refreshDailyStats();
  }, [persona, refreshDailyStats, theme, visualTheme]);

  useEffect(() => {
    document.title = `(${formatTime(Math.ceil(timeRemaining))}) ${getModeTitle(mode)} — FocusFlow`;
  }, [mode, timeRemaining]);

  const switchMode = useCallback((nextMode, autoStart = false) => {
    if (!TIMER_MODES.includes(nextMode)) return;
    const id = createId();
    setSessionId(id);
    const duration = getDuration(nextMode, settings);
    timeRemainingRef.current = duration;
    timerDeadlineRef.current = autoStart ? Date.now() + duration * 1000 : null;
    setIsRunning(false);
    setMode(nextMode);
    setTotalDuration(duration);
    setTimeRemaining(duration);
    if (autoStart) setIsRunning(true);
    writeTimerSnapshot({
      id,
      mode: nextMode,
      totalDuration: duration,
      remaining: duration,
      running: autoStart,
      deadline: timerDeadlineRef.current,
    });
  }, [settings]);

  const handleSessionComplete = useCallback((end) => {
    audio.playBellChime();
    burst(80);

    if (mode === 'pomodoro') {
      setFocusCompletionPulse((current) => current + 1);
      const minutes = totalDuration / 60;
      recordPomodoro(minutes, activeTaskId, sessionId, new Date(end).toISOString());
      if (
        stats.totalFocusMinutes < dailyGoalMinutes
        && stats.totalFocusMinutes + minutes >= dailyGoalMinutes
      ) {
        notify('Daily focus goal reached. Beautiful work!');
      }

      notify('Pomodoro session completed! Time for a breath');
      const nextMode = (stats.sessionsCompleted + 1) % 4 === 0 ? 'longBreak' : 'shortBreak';
      switchMode(nextMode, settings.autoStartBreaks);
      return;
    }

    recordBreak(mode);
    notify('Break is over! Ready to return to flow?');
    switchMode('pomodoro', settings.autoStartPomodoros);
  }, [
    activeTaskId,
    audio,
    burst,
    dailyGoalMinutes,
    mode,
    notify,
    recordBreak,
    recordPomodoro,
    sessionId,
    settings,
    stats,
    totalDuration,
    switchMode,
  ]);

  const handleTick = useCallback((seconds) => {
    if (Math.ceil(seconds) !== Math.ceil(timeRemainingRef.current)) setTimeRemaining(seconds);
    timeRemainingRef.current = seconds;
  }, []);
  useDeadline(isRunning, timerDeadlineRef, handleTick, handleSessionComplete);

  const startTimer = useCallback(() => {
    if (isRunning) return;
    audio.playTick();
    timerDeadlineRef.current = Date.now() + timeRemainingRef.current * 1000;
    setIsRunning(true);
    writeTimerSnapshot({
      id: sessionId,
      mode,
      totalDuration,
      remaining: timeRemainingRef.current,
      running: true,
      deadline: timerDeadlineRef.current,
    });
  }, [audio, isRunning, mode, sessionId, totalDuration]);

  const pauseTimer = useCallback(() => {
    if (timerDeadlineRef.current) {
      const remaining = (timerDeadlineRef.current - Date.now()) / 1000;
      if (remaining <= 0) {
        handleSessionComplete(timerDeadlineRef.current);
        return;
      }
      timeRemainingRef.current = remaining;
      setTimeRemaining(timeRemainingRef.current);
    }
    timerDeadlineRef.current = null;
    setIsRunning(false);
    writeTimerSnapshot({
      id: sessionId,
      mode,
      totalDuration,
      remaining: timeRemainingRef.current,
      running: false,
      deadline: null,
    });
  }, [handleSessionComplete, mode, sessionId, totalDuration]);

  const toggleTimer = useCallback((currentlyRunning = isRunning) => {
    if (currentlyRunning) pauseTimer();
    else startTimer();
  }, [isRunning, pauseTimer, startTimer]);

  const resetTimer = useCallback(() => {
    audio.playTick();
    switchMode(mode);
    notify('Timer reset');
  }, [audio, mode, notify, switchMode]);

  const addFiveMinutes = useCallback(() => {
    if (totalDuration + 300 > 180 * 60) return;
    if (timerDeadlineRef.current && timerDeadlineRef.current <= Date.now()) {
      handleSessionComplete(timerDeadlineRef.current);
      return;
    }
    if (timerDeadlineRef.current) timerDeadlineRef.current += 300_000;
    const remaining = timerDeadlineRef.current
      ? (timerDeadlineRef.current - Date.now()) / 1000
      : timeRemainingRef.current + 300;
    timeRemainingRef.current = remaining;
    setTimeRemaining(remaining);
    setTotalDuration(totalDuration + 300);
    writeTimerSnapshot({
      id: sessionId,
      mode, totalDuration: totalDuration + 300, remaining, running: isRunning, deadline: timerDeadlineRef.current,
    });
  }, [handleSessionComplete, isRunning, mode, sessionId, totalDuration]);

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
      id: createId(),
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
  }, [audio, notify, setTasks]);

  const toggleTaskCompletion = useCallback((taskId) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    const willComplete = !task.completed;
    setTasks((current) => current.map((item) => (
      item.id === taskId ? { ...item, completed: willComplete } : item
    )));
    audio.playTick();

    if (willComplete) {
      if (activeTaskId === taskId) setActiveTaskId(null);
      notify(`Completed "${task.title}"`);
      const remainingActive = tasks.filter((item) => item.id !== taskId && !item.completed).length;
      if (remainingActive === 0 && tasks.length > 0) {
        burst(90);
        notify('All tasks completed today');
      }
    }
  }, [activeTaskId, audio, burst, notify, setActiveTaskId, setTasks, tasks]);

  const offerUndo = useCallback((message, removedIds) => {
    const restoreActive = removedIds.has(activeTaskId);
    notify(message, {
      label: 'Undo',
      run: () => {
        setTasks((current) => restoreTasks(current, tasks, removedIds));
        if (restoreActive && !useFocusStore.getState().activeTaskId) setActiveTaskId(activeTaskId);
      },
    });
  }, [activeTaskId, notify, setActiveTaskId, setTasks, tasks]);

  const deleteTask = useCallback((taskId) => {
    const task = tasks.find((item) => item.id === taskId);
    if (!task) return;
    setTasks((current) => current.filter((item) => item.id !== taskId));
    if (activeTaskId === taskId) setActiveTaskId(null);
    offerUndo(`Deleted "${task.title}"`, new Set([taskId]));
  }, [activeTaskId, offerUndo, setActiveTaskId, setTasks, tasks]);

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
  }, [activeTaskId, notify, setActiveTaskId, tasks]);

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
  }, [setTasks]);

  const clearCompletedTasks = useCallback(() => {
    const completedIds = new Set(tasks.filter((task) => task.completed).map((task) => task.id));
    const completedCount = completedIds.size;
    if (completedCount === 0) {
      notify('No completed tasks to clear');
      return;
    }
    if (tasks.some((task) => task.id === activeTaskId && task.completed)) {
      setActiveTaskId(null);
    }
    setTasks((current) => current.filter((task) => !task.completed));
    audio.playTick();
    offerUndo(`Cleared ${completedCount} completed task${completedCount > 1 ? 's' : ''}`, completedIds);
  }, [activeTaskId, audio, notify, offerUndo, setActiveTaskId, setTasks, tasks]);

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
  }, [audio, notify, setTheme, theme]);

  const changePersona = useCallback((nextPersona) => {
    const nextTheme = getTheme(nextPersona);
    if (!nextTheme) return;
    setPersona(resolvePersona(nextPersona));
    setTheme(nextTheme.preferredTheme);
    notify(`Focus persona changed to ${nextTheme.label}`);
  }, [notify, setPersona, setTheme]);

  const applySettings = useCallback((draft) => {
    const nextSettings = {
      ...settings,
      pomodoro: clampSetting(draft.pomodoro, 1, 90, DEFAULT_SETTINGS.pomodoro),
      shortBreak: clampSetting(draft.shortBreak, 1, 30, DEFAULT_SETTINGS.shortBreak),
      longBreak: clampSetting(draft.longBreak, 1, 60, DEFAULT_SETTINGS.longBreak),
      autoStartBreaks: Boolean(draft.autoStartBreaks),
      autoStartPomodoros: Boolean(draft.autoStartPomodoros),
      autoMusic: Boolean(draft.autoMusic),
      breakCues: draft.breakCues,
    };
    setSettings(nextSettings);
    if (!isRunning && settings[mode] !== nextSettings[mode]) {
      const duration = getDuration(mode, nextSettings);
      timeRemainingRef.current = duration;
      timerDeadlineRef.current = null;
      setTotalDuration(duration);
      setTimeRemaining(duration);
      const id = createId();
      setSessionId(id);
      writeTimerSnapshot({ id, mode, totalDuration: duration, remaining: duration, running: false, deadline: null });
    }
    notify('Settings saved successfully');
  }, [isRunning, mode, notify, setSettings, settings]);

  const testChime = useCallback(() => {
    audio.playBellChime(true);
  }, [audio]);

  const taskInFocus = tasks.find((task) => task.id === activeTaskId) || null;
  const sessionCounts = {
    pomodoro: stats.sessionsCompleted,
    shortBreak: stats.shortBreaksCompleted || 0,
    longBreak: stats.longBreaksCompleted || 0,
  };

  return {
    activeTaskId,
    addTask,
    addFiveMinutes,
    applySettings,
    changeFilter,
    changeMode,
    changePersona,
    clearCompletedTasks,
    deleteTask,
    dismissToast: dismiss,
    endsAt: isRunning ? timerDeadlineRef.current : null,
    filter,
    focusCompletionPulse,
    isRunning,
    mode,
    moveTaskTo,
    notify,
    persona,
    resetTimer,
    setActiveFocusTask,
    settings,
    sessionCounts,
    sessionId,
    playCue: audio.playBellChime,
    skipTimer,
    soundEnabled,
    stats,
    taskInFocus,
    tasks,
    testChime,
    theme,
    timeRemaining,
    toggleTaskCompletion,
    setSoundEnabled,
    toggleTheme,
    toggleTimer,
    toasts,
    totalDuration,
    canvasRef,
  };
}
