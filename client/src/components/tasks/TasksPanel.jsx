import { Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import ActivePill from '../motion/ActivePill.jsx';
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

  function moveVisible(index, direction) {
    const neighbour = visibleTasks[index + direction];
    if (neighbour) onMoveTo(visibleTasks[index].id, neighbour.id);
  }

  return (
    <section className="panel tasks-panel glass-card" aria-label="Tasks List Section">
      <div className="tasks-header">
        <p className="tasks-summary">
          {tasks.length === 0 ? 'Nothing planned yet' : `${completed} of ${tasks.length} done`}
        </p>
        <div className="task-progress-track" aria-hidden="true">
          <div className="task-progress-fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>

      <TaskComposer inputRef={inputRef} onAddTask={onAddTask} />

      <div className="tasks-toolbar">
        <div className="filter-pills" role="group" aria-label="Filter tasks">
          {FILTERS.map(({ value, label }) => (
            <button
              className={`filter-pill ${filter === value ? 'active' : ''}`}
              data-filter={value}
              aria-pressed={filter === value}
              type="button"
              key={value}
              onClick={() => onChangeFilter(value)}
            >
              {filter === value && <ActivePill group="task-filter" />}
              {label} <span className="filter-count">{counts[value]}</span>
            </button>
          ))}
        </div>
        <button
          className="toolbar-text-btn"
          type="button"
          disabled={completed === 0}
          onClick={onClearCompleted}
        >
          <Trash2 size={14} />
          <span>Clear done</span>
        </button>
      </div>

      <TaskList
        activeTaskId={activeTaskId}
        filter={filter}
        hasTasks={tasks.length > 0}
        tasks={visibleTasks}
        onComplete={onComplete}
        onDelete={onDelete}
        onFocus={onFocus}
        onMoveTo={onMoveTo}
        onMove={moveVisible}
      />
    </section>
  );
}
