import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import TaskComposer from './TaskComposer.jsx';
import TaskList from './TaskList.jsx';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Done' },
];

export default function TasksPanel({
  activeTaskId,
  filter,
  inputRef,
  tasks,
  onAddTask,
  onChangeFilter,
  onClearCompleted,
  onComplete,
  onDelete,
  onFocus,
  onMove,
  onMoveTo,
}) {
  const completed = tasks.filter((task) => task.completed).length;
  const active = tasks.length - completed;
  const counts = { all: tasks.length, active, completed };
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const visibleTasks = useMemo(() => tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  }), [filter, tasks]);

  return (
    <section className="panel tasks-panel glass-card" aria-label="Tasks List Section">
      <div className="tasks-header">
        <div className="tasks-title-group">
          <h2 className="tasks-heading">Today&apos;s Focus Tasks</h2>
          <div className="tasks-progress-summary">
            <span className="count-pill">{completed} / {tasks.length} Done</span>
          </div>
        </div>
        <div className="task-progress-track" aria-hidden="true">
          <div className="task-progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <TaskComposer inputRef={inputRef} onAddTask={onAddTask} />

      <div className="tasks-toolbar">
        <div className="filter-pills" role="tablist" aria-label="Filter tasks">
          {FILTERS.map(({ value, label }) => (
            <motion.button
              className={`filter-pill ${filter === value ? 'active' : ''}`}
              data-filter={value}
              role="tab"
              aria-selected={filter === value}
              type="button"
              key={value}
              onClick={() => onChangeFilter(value)}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 480, damping: 28 }}
            >
              {label} <span className="filter-count">{counts[value]}</span>
            </motion.button>
          ))}
        </div>
        <button
          className="toolbar-text-btn"
          type="button"
          title="Clear all completed tasks"
          onClick={onClearCompleted}
        >
          <Trash2 size={14} />
          <span>Clear Done</span>
        </button>
      </div>

      <TaskList
        activeTaskId={activeTaskId}
        tasks={visibleTasks}
        onComplete={onComplete}
        onDelete={onDelete}
        onFocus={onFocus}
        onMoveTo={onMoveTo}
        onMove={onMove}
      />

      <div className="tasks-footer-info">
        <span className="hint-item"><kbd>Space</kbd> Play/Pause</span>
        <span className="hint-item"><kbd>R</kbd> Reset</span>
        <span className="hint-item"><kbd>S</kbd> Skip</span>
        <span className="hint-item"><kbd>/</kbd> Quick Task</span>
      </div>
    </section>
  );
}
