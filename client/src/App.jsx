import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import SoundMixer from './components/audio/SoundMixer.jsx';
import BrandHeader from './components/brand/BrandHeader.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import FocusEditorial from './components/layout/FocusEditorial.jsx';
import SettingsModal from './components/layout/SettingsModal.jsx';
import WinterMascot from './components/layout/WinterMascot.jsx';
import TasksDrawer from './components/tasks/TasksDrawer.jsx';
import TasksPanel from './components/tasks/TasksPanel.jsx';
import TimerPanel from './components/timer/TimerPanel.jsx';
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
  const showQuote = useFocusStore((state) => state.showQuote);
  const setShowQuote = useFocusStore((state) => state.setShowQuote);
  const showTimerRing = useFocusStore((state) => state.showTimerRing);
  const setShowTimerRing = useFocusStore((state) => state.setShowTimerRing);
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
  const selectFocusTask = useCallback((taskId) => {
    flow.setActiveFocusTask(taskId);
    closeTasksDrawer();
  }, [closeTasksDrawer, flow.setActiveFocusTask]);
  const activeTaskCount = flow.tasks.filter((task) => !task.completed).length;
  const currentStreak = flow.stats.currentStreak || 0;
  const audioControl = (
    <SoundMixer
      volumes={mixerVolumes}
      onVolumeChange={setMixerVolume}
      onError={flow.notify}
    />
  );
  const tasksControl = (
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
        wallpapers={wallpapers}
        selectedWallpaper={selectedWallpaper}
        onSelectWallpaper={setSelectedWallpaper}
        landing={<FocusEditorial />}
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
            currentStreak={currentStreak}
            onBackdropModeChange={setBackdropMode}
            onBlurLevelChange={setBlurLevel}
            onCustomBackgroundChange={setCustomBackground}
            onSelectWallpaper={selectWallpaper}
            onOpenStats={openStats}
            onPersonaChange={flow.changePersona}
            onOpenSettings={flow.openSettings}
            onThemeToggle={flow.toggleTheme}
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
          sessionCounts={flow.sessionCounts}
          settings={flow.settings}
          timeRemaining={flow.timeRemaining}
          totalDuration={flow.totalDuration}
          audioControl={audioControl}
          tasksControl={tasksControl}
          showQuote={showQuote}
          onModeChange={flow.changeMode}
          onSetDuration={flow.setCurrentDuration}
          onTimerToggle={flow.toggleTimer}
        />
      </AppLayout>

      <WinterMascot />

      <SettingsModal
        isOpen={flow.settingsOpen}
        settings={flow.settings}
        soundEnabled={flow.soundEnabled}
        showQuote={showQuote}
        showTimerRing={showTimerRing}
        onApply={flow.applySettings}
        onClose={flow.closeSettings}
        onSoundToggle={flow.toggleSound}
        onTestChime={flow.testChime}
        onQuoteToggle={(event) => setShowQuote(event.target.checked)}
        onTimerRingToggle={(event) => setShowTimerRing(event.target.checked)}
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
