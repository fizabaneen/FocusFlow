import { useCallback, useEffect, useRef, useState } from 'react';
import { BACKDROP_MODES } from './components/background/BackdropControl.jsx';
import AmbientMusicControl from './components/audio/AmbientMusicControl.jsx';
import BrandHeader from './components/brand/BrandHeader.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import SettingsModal from './components/layout/SettingsModal.jsx';
import TasksDrawer from './components/tasks/TasksDrawer.jsx';
import TasksPanel from './components/tasks/TasksPanel.jsx';
import TimerPanel from './components/timer/TimerPanel.jsx';
import { useFocusFlow } from './hooks/useFocusFlow.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';

const DEFAULT_BLUR_LEVEL = 20;
const BLUR_PREFERENCE_VERSION = '2';

function loadBackdropMode() {
  const savedMode = localStorage.getItem('focusflow_backdrop_mode');
  return BACKDROP_MODES.includes(savedMode) ? savedMode : 'minimal';
}

function loadBlurLevel() {
  const savedLevel = localStorage.getItem('focusflow_blur_level');
  const savedVersion = localStorage.getItem('focusflow_blur_level_version');
  if (
    savedVersion !== BLUR_PREFERENCE_VERSION
    && (savedLevel === null || Number(savedLevel) === 14)
  ) {
    return DEFAULT_BLUR_LEVEL;
  }
  if (savedLevel === null) return DEFAULT_BLUR_LEVEL;
  const parsedLevel = Number(savedLevel);
  return Number.isFinite(parsedLevel)
    ? Math.min(24, Math.max(0, parsedLevel))
    : DEFAULT_BLUR_LEVEL;
}

export default function App() {
  const flow = useFocusFlow();
  const taskInputRef = useRef(null);
  const [tasksDrawerOpen, setTasksDrawerOpen] = useState(false);
  const [backdropMode, setBackdropMode] = useState(loadBackdropMode);
  const [blurLevel, setBlurLevel] = useState(loadBlurLevel);
  const openTasksDrawer = useCallback(() => setTasksDrawerOpen(true), []);
  const closeTasksDrawer = useCallback(() => setTasksDrawerOpen(false), []);
  const selectFocusTask = useCallback((taskId) => {
    flow.setActiveFocusTask(taskId);
    closeTasksDrawer();
  }, [closeTasksDrawer, flow.setActiveFocusTask]);
  const activeTaskCount = flow.tasks.filter((task) => !task.completed).length;

  useEffect(() => {
    localStorage.setItem('focusflow_backdrop_mode', backdropMode);
    localStorage.setItem('focusflow_blur_level', String(blurLevel));
    localStorage.setItem('focusflow_blur_level_version', BLUR_PREFERENCE_VERSION);
  }, [backdropMode, blurLevel]);

  useKeyboardShortcuts({
    isRunning: flow.isRunning,
    onToggleTimer: flow.toggleTimer,
    onReset: flow.resetTimer,
    onSkip: flow.skipTimer,
    onCloseSettings: flow.closeSettings,
    onCloseTasks: closeTasksDrawer,
    onOpenTasks: openTasksDrawer,
    taskInputRef,
  });

  return (
    <>
      <AppLayout
        canvasRef={flow.canvasRef}
        backdropMode={backdropMode}
        blurLevel={blurLevel}
        isTimerRunning={flow.isRunning && flow.mode === 'pomodoro'}
        persona={flow.persona}
        header={(
          <BrandHeader
<<<<<<< HEAD
            backdropMode={backdropMode}
            blurLevel={blurLevel}
            persona={flow.persona}
            stats={flow.stats}
            theme={flow.theme}
            onBackdropModeChange={setBackdropMode}
            onBlurLevelChange={setBlurLevel}
            onPersonaChange={flow.changePersona}
            onOpenSettings={flow.openSettings}
            onThemeToggle={flow.toggleTheme}
=======
            stats={flow.stats}
            onOpenSettings={flow.openSettings}
>>>>>>> origin/main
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
          onModeChange={flow.changeMode}
          onReset={flow.resetTimer}
          onSkip={flow.skipTimer}
          onTimerToggle={flow.toggleTimer}
        />
      </AppLayout>

      <div className="focus-bottom-dock">
        <AmbientMusicControl
          track={flow.settings.pianoTrack}
          volume={flow.settings.pianoVolume}
          onTrackChange={flow.setPianoTrack}
          onVolumeChange={flow.setPianoVolume}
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
    </>
  );
}
