import { useEffect, useRef, useState } from 'react';
import { BACKDROP_MODES } from './components/background/BackdropControl.jsx';
import BrandHeader from './components/brand/BrandHeader.jsx';
import CreatorFooter from './components/brand/CreatorFooter.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import SettingsModal from './components/layout/SettingsModal.jsx';
import TasksPanel from './components/tasks/TasksPanel.jsx';
import TimerPanel from './components/timer/TimerPanel.jsx';
import { useFocusFlow } from './hooks/useFocusFlow.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';

const DEFAULT_BLUR_LEVEL = 20;
const BLUR_PREFERENCE_VERSION = '2';

function loadBackdropMode() {
  const savedMode = localStorage.getItem('focusflow_backdrop_mode');
  return BACKDROP_MODES.includes(savedMode) ? savedMode : 'wallpaper';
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
  const [backdropMode, setBackdropMode] = useState(loadBackdropMode);
  const [blurLevel, setBlurLevel] = useState(loadBlurLevel);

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
            backdropMode={backdropMode}
            blurLevel={blurLevel}
            soundEnabled={flow.soundEnabled}
            stats={flow.stats}
            theme={flow.theme}
            onBackdropModeChange={setBackdropMode}
            onBlurLevelChange={setBlurLevel}
            onOpenSettings={flow.openSettings}
            onThemeToggle={flow.toggleTheme}
            onSoundToggle={flow.toggleSound}
          />
        )}
        footer={<CreatorFooter />}
        toasts={flow.toasts}
        onDismissToast={flow.dismissToast}
      >
        <TimerPanel
          activeTask={flow.taskInFocus}
          focusCompletionPulse={flow.focusCompletionPulse}
          isRunning={flow.isRunning}
          mode={flow.mode}
          persona={flow.persona}
          settings={flow.settings}
          stats={flow.stats}
          timeRemaining={flow.timeRemaining}
          totalDuration={flow.totalDuration}
          onModeChange={flow.changeMode}
          onPersonaChange={flow.changePersona}
          onReset={flow.resetTimer}
          onSkip={flow.skipTimer}
          onTimerToggle={flow.toggleTimer}
          notify={flow.notify}
        />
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
          onFocus={flow.setActiveFocusTask}
          onMove={flow.moveTask}
          onMoveTo={flow.moveTaskTo}
        />
      </AppLayout>

      <SettingsModal
        isOpen={flow.settingsOpen}
        settings={flow.settings}
        onApply={flow.applySettings}
        onClose={flow.closeSettings}
        onTestChime={flow.testChime}
        onTrackChange={flow.setPianoTrack}
        onVolumeChange={flow.setPianoVolume}
      />
    </>
  );
}
