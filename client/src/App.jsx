import { useRef } from 'react';
import BrandHeader from './components/brand/BrandHeader.jsx';
import CreatorFooter from './components/brand/CreatorFooter.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import SettingsModal from './components/layout/SettingsModal.jsx';
import TasksPanel from './components/tasks/TasksPanel.jsx';
import TimerPanel from './components/timer/TimerPanel.jsx';
import { useFocusFlow } from './hooks/useFocusFlow.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';

export default function App() {
  const flow = useFocusFlow();
  const taskInputRef = useRef(null);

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
        header={(
          <BrandHeader
            soundEnabled={flow.soundEnabled}
            stats={flow.stats}
            theme={flow.theme}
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
