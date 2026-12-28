import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { MountainSnow } from 'lucide-react';
import OfficialPlayer from './components/audio/OfficialPlayer.jsx';
import SoundMixer from './components/audio/SoundMixer.jsx';
import AmbientBackdrop from './components/background/AmbientBackdrop.jsx';
import BackdropControl from './components/background/BackdropControl.jsx';
import BrandHeader from './components/brand/BrandHeader.jsx';
import Modal from './components/layout/Modal.jsx';
import SettingsModal from './components/layout/SettingsModal.jsx';
import ShortcutsModal from './components/layout/ShortcutsModal.jsx';
import ToastViewport, { ToastContext } from './components/layout/ToastViewport.jsx';
import TasksPanel from './components/tasks/TasksPanel.jsx';
import TimerPanel from './components/timer/TimerPanel.jsx';
import { useFocusFlow } from './hooks/useFocusFlow.js';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js';
import { useFocusStore } from './store/useFocusStore.js';
import { currentScene } from './config/wallpapers.js';

const StatsModal = lazy(() => import('./components/layout/StatsModal.jsx'));

export default function App() {
  const flow = useFocusFlow();
  const store = useFocusStore();
  const scene = currentScene(store);
  const taskInputRef = useRef(null);
  const [modal, open] = useState(null);
  const [officialOpen, setOfficialOpen] = useState(false);
  const [zen, setZen] = useState(false);
  const [tone, setTone] = useState('dark');
  const close = () => open(null);
  const toggleZen = useCallback(() => setZen((active) => !active), []);

  useKeyboardShortcuts({ flow, modal, open, zen, toggleZen });
  useEffect(() => {
    if (flow.focusCompletionPulse) {
      setZen(false);
      open(null);
    }
  }, [flow.focusCompletionPulse]);

  const { sessionsCompleted } = flow.stats;
  const cycleDots = flow.mode === 'longBreak' && sessionsCompleted > 0 && sessionsCompleted % 4 === 0
    ? 4 : sessionsCompleted % 4;

  return (
    <ToastContext.Provider value={{ toasts: flow.toasts, onDismiss: flow.dismissToast }}>
      <div className="workspace" data-tone={tone} data-zen={zen}
        onClickCapture={(event) => {
          if (event.detail && !modal) event.target.closest('button')?.blur();
        }}
      >
        <AmbientBackdrop scene={scene} setTone={setTone} blurLevel={store.blurLevel}
          effects={store.showEffects} paused={Boolean(modal)} onError={flow.notify} />
        <canvas className="confetti" ref={flow.canvasRef} aria-hidden="true" />
        <BrandHeader flow={flow} activeTask={flow.taskInFocus} zen={zen} onToggleZen={toggleZen} onOpen={open} />
        <TimerPanel flow={flow} showQuote={store.showQuote} />
        <footer className="dock">
          <button className="scene-label" onClick={() => open('wallpapers')}>
            <MountainSnow size={17} />{scene.alt}
          </button>
          <SoundMixer
            scene={scene}
            mode={flow.mode}
            isRunning={flow.isRunning}
            autoMusic={flow.settings.autoMusic}
            volumes={store.mixerVolumes}
            onVolumeChange={store.setMixerVolume}
            onError={flow.notify}
            officialOpen={officialOpen}
            onToggleOfficial={() => setOfficialOpen((active) => !active)}
            isOpen={modal === 'mixer'}
            onOpen={() => open('mixer')}
            onClose={close}
          />
          <button className="session-count" onClick={() => open('stats')}>
            <span className="session-dots" aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <i key={index} className={index < cycleDots ? 'filled' : ''} />
              ))}
            </span>
            {sessionsCompleted} session{sessionsCompleted === 1 ? '' : 's'} today
          </button>
        </footer>
        <AnimatePresence>
          {officialOpen && <OfficialPlayer key="official" onClose={() => setOfficialOpen(false)} />}
        </AnimatePresence>
        {!modal && <ToastViewport />}
        <AnimatePresence>
          {modal === 'tasks' && (
            <Modal key="tasks" title="Tasks" className="tasks-drawer" initialFocus={taskInputRef} onClose={close}>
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
                onFocus={(id) => { flow.setActiveFocusTask(id); close(); }}
                onMoveTo={flow.moveTaskTo}
              />
            </Modal>
          )}
          {modal === 'settings' && (
            <SettingsModal key="settings" flow={flow} showQuote={store.showQuote} onQuoteChange={store.setShowQuote} onClose={close} />
          )}
          {modal === 'stats' && (
            <Suspense key="stats" fallback={<Modal title="Focus analytics" onClose={close}>Loading history…</Modal>}>
              <StatsModal stats={flow.stats} dailyGoalMinutes={store.dailyGoalMinutes}
                pendingCount={store.sessions.filter((session) => !session.synced).length}
                onClose={close} onDailyGoalChange={store.setDailyGoalMinutes} />
            </Suspense>
          )}
          {modal === 'wallpapers' && <BackdropControl key="wallpapers" onClose={close} />}
          {modal === 'shortcuts' && <ShortcutsModal key="shortcuts" onClose={close} />}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
