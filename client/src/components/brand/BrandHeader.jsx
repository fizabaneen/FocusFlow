import MiniTimer from '../timer/MiniTimer.jsx';
import { ChartNoAxesColumn, ChevronDown, Image, Keyboard, ListTodo, Maximize, Minimize, Settings2 } from 'lucide-react';

export default function BrandHeader({ flow, activeTask, zen, onToggleZen, onOpen }) {
  return (
    <header className="topbar">
      <div className="wordmark">
        <svg viewBox="0 0 40 36" fill="none" stroke="currentColor" strokeWidth="3.8" strokeLinecap="round" aria-hidden="true">
          <path pathLength="1" d="M3 24c6 0 10-15 17-15s9 15 17 15M10 28c5-2 7-10 10-10s5 8 10 10" />
          <circle cx="30" cy="7" r="3" fill="currentColor" stroke="none" />
        </svg>
        FocusFlow
      </div>
      <button type="button" className={activeTask ? 'task-trigger glass has-task' : 'task-trigger glass'} onClick={() => onOpen('tasks')}
        aria-label={`Open tasks${activeTask ? ', focusing on ' + activeTask.title : ''}`}>
        <ListTodo size={18} />
        <span>{activeTask?.title || 'Select a task'}</span>
        <ChevronDown size={15} />
      </button>
      <nav aria-label="Workspace tools">
        <button className="icon glass" title="Focus analytics" aria-label="Focus analytics" onClick={() => onOpen('stats')}>
          <ChartNoAxesColumn size={20} strokeWidth={2.5} />
        </button>
        <button className="icon glass" title="Wallpapers" aria-label="Wallpapers" onClick={() => onOpen('wallpapers')}>
          <Image size={19} />
        </button>
        <button className="icon glass" title="Timer settings" aria-label="Timer settings" onClick={() => onOpen('settings')}>
          <Settings2 size={20} />
        </button>
        <button className="icon glass shortcuts-open" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts"
          onClick={() => onOpen('shortcuts')}>
          <Keyboard size={19} />
        </button>
        <MiniTimer flow={flow} />
        <button className="icon glass zen-toggle" title="Zen mode (Z)" aria-label={zen ? 'Exit Zen mode' : 'Enter Zen mode'}
          aria-pressed={zen} onClick={onToggleZen}>
          {zen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>
      </nav>
    </header>
  );
}
