import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import SoundMixer from './components/audio/SoundMixer.jsx';
import BrandHeader from './components/brand/BrandHeader.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import SettingsModal from './components/layout/SettingsModal.jsx';
import TasksDrawer from './components/tasks/TasksDrawer.jsx';
import TasksPanel from './components/tasks/TasksPanel.jsx';
import TimerPanel from './components/timer/TimerPanel.jsx';
import { getDateKey } from './config/constants.js';
import { useFocusFlow } from './hooks/useFocusFlow.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';
import { useWallpapers } from './hooks/useWallpapers.js';
import { useFocusStore } from './store/useFocusStore.js';

const StatsModal = lazy(() => import('./components/layout/StatsModal.jsx'));

export default function App() {
  const flow = useFocusFlow();
  const taskInputRef = useRef(null);
  const [tasksDrawerOpen, setTasksDrawerOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);
  const backdropMode = useFocusStore((state) => state.backdropMode);
  const setBackdropMode = useFocusStore((state) => state.setBackdropMode);
  const selectedWallpaper = useFocusStore((state) => state.selectedWallpaper);
  const setSelectedWallpaper = useFocusStore((state) => state.setSelectedWallpaper);
  const blurLevel = useFocusStore((state) => state.blurLevel);
  const setBlurLevel = useFocusStore((state) => state.setBlurLevel);
  const visualTheme = useFocusStore((state) => state.visualTheme);
  const setVisualTheme = useFocusStore((state) => state.setVisualTheme);
  const customBackground = useFocusStore((state) => state.customBackground);
  const setCustomBackground = useFocusStore((state) => state.setCustomBackground);
  const dailyGoalMinutes = useFocusStore((state) => state.dailyGoalMinutes);
  const setDailyGoalMinutes = useFocusStore((state) => state.setDailyGoalMinutes);
  const mixerVolumes = useFocusStore((state) => state.mixerVolumes);
  const setMixerVolume = useFocusStore((state) => state.setMixerVolume);
  const wallpapers = useWallpapers(flow.persona);
  const selectWallpaper = useCallback((wallpaper) => {
    setSelectedWallpaper(wallpaper);
    setBackdropMode('wallpaper');
  }, [setBackdropMode, setSelectedWallpaper]);
  const openTasksDrawer = useCallback(() => setTasksDrawerOpen(true), []);
  const closeTasksDrawer = useCallback(() => setTasksDrawerOpen(false), []);
  const openStats = useCallback(() => setStatsOpen(true), []);
  const closeStats = useCallback(() => setStatsOpen(false), []);
  const exitZen = useCallback(() => setZenMode(false), []);
  const toggleZen = useCallback(() => setZenMode((enabled) => !enabled), []);
  const selectFocusTask = useCallback((taskId) => {
    flow.setActiveFocusTask(taskId);
    closeTasksDrawer();
  }, [closeTasksDrawer, flow.setActiveFocusTask]);
  const activeTaskCount = flow.tasks.filter((task) => !task.completed).length;
  const dailyFocusMinutes = (
    (flow.stats.date === getDateKey() ? flow.stats.totalFocusMinutes : 0)
    + (flow.mode === 'pomodoro'
      ? Math.max(0, flow.totalDuration - flow.timeRemaining) / 60
      : 0)
  );

  useEffect(() => {
    document.documentElement.dataset.zenMode = zenMode && flow.isRunning ? 'true' : 'false';
    return () => {
      delete document.documentElement.dataset.zenMode;
    };
  }, [flow.isRunning, zenMode]);

  useKeyboardShortcuts({
    isRunning: flow.isRunning,
    onToggleTimer: flow.toggleTimer,
    onReset: flow.resetTimer,
    onSkip: flow.skipTimer,
    onCloseSettings: flow.closeSettings,
    onCloseTasks: closeTasksDrawer,
    onCloseStats: closeStats,
    onExitZen: exitZen,
    onOpenTasks: openTasksDrawer,
    taskInputRef,
  });

  return (
    <>
      <AppLayout
        canvasRef={flow.canvasRef}
        backdropMode={backdropMode}
        blurLevel={blurLevel}
        customBackground={customBackground}
        visualTheme={visualTheme}
        wallpapers={wallpapers}
        selectedWallpaper={selectedWallpaper}
        onSelectWallpaper={setSelectedWallpaper}
        isTimerRunning={flow.isRunning && flow.mode === 'pomodoro'}
        header={(
          <BrandHeader
            backdropMode={backdropMode}
            blurLevel={blurLevel}
            customBackground={customBackground}
            wallpapers={wallpapers}
            selectedWallpaper={selectedWallpaper}
            persona={flow.persona}
            theme={flow.theme}
            visualTheme={visualTheme}
            zenMode={zenMode}
            onBackdropModeChange={setBackdropMode}
            onBlurLevelChange={setBlurLevel}
            onCustomBackgroundChange={setCustomBackground}
            onSelectWallpaper={selectWallpaper}
            onOpenStats={openStats}
            onPersonaChange={flow.changePersona}
            onOpenSettings={flow.openSettings}
            onThemeToggle={flow.toggleTheme}
            onToggleZen={toggleZen}
            onVisualThemeChange={setVisualTheme}
            onError={flow.notify}
          />
        )}
        toasts={flow.toasts}
        onDismissToast={flow.dismissToast}
      >
        <TimerPanel
          activeTask={flow.taskInFocus}
          focusCompletionPulse={flow.focusCompletionPulse}
          isRunning={flow.isRunning}
          mode={flow.mode}
          settings={flow.settings}
          timeRemaining={flow.timeRemaining}
          totalDuration={flow.totalDuration}
          dailyFocusMinutes={dailyFocusMinutes}
          dailyGoalMinutes={dailyGoalMinutes}
          onModeChange={flow.changeMode}
          onReset={flow.resetTimer}
          onSetDuration={flow.setCurrentDuration}
          onSkip={flow.skipTimer}
          onTimerToggle={flow.toggleTimer}
        />
      </AppLayout>

      <div className="focus-bottom-dock">
        <SoundMixer
          volumes={mixerVolumes}
          onVolumeChange={setMixerVolume}
          onError={flow.notify}
        />
        <TasksDrawer
          isOpen={tasksDrawerOpen}
          activeTaskCount={activeTaskCount}
          inputRef={taskInputRef}
          onOpen={openTasksDrawer}
          onClose={closeTasksDrawer}
        >
          <TasksPanel
            activeTaskId={flow.activeTaskId}
            filter={flow.filter}
            inputRef={taskInputRef}
            tasks={flow.tasks}
            onAddTask={flow.addTask}
            onChangeFilter={flow.changeFilter}
            onClearCompleted={flow.clearCompletedTasks}
            onComplete={flow.toggleTaskCompletion}
            onDelete={flow.deleteTask}
            onFocus={selectFocusTask}
            onMove={flow.moveTask}
            onMoveTo={flow.moveTaskTo}
          />
        </TasksDrawer>
      </div>

      <SettingsModal
        isOpen={flow.settingsOpen}
        settings={flow.settings}
        soundEnabled={flow.soundEnabled}
        onApply={flow.applySettings}
        onClose={flow.closeSettings}
        onSoundToggle={flow.toggleSound}
        onTestChime={flow.testChime}
      />
      {statsOpen && (
        <Suspense fallback={null}>
          <StatsModal
            isOpen={statsOpen}
            stats={flow.stats}
            dailyGoalMinutes={dailyGoalMinutes}
            onClose={closeStats}
            onDailyGoalChange={setDailyGoalMinutes}
          />
        </Suspense>
      )}
    </>
  );
}
