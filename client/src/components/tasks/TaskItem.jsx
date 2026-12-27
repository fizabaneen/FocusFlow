import { motion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp, Pin, Timer, Trash2 } from 'lucide-react';
import { duration, springs } from '../../config/motion.js';

export default function TaskItem({
  ref,
  task,
  active,
  onComplete,
  onDelete,
  onFocus,
  onMove,
  onMoveTo,
  isFirst,
  isLast,
}) {
  return (
    <motion.li
      ref={ref}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', task.id);
      }}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        event.currentTarget.classList.add('drag-over');
      }}
      onDragLeave={(event) => {
        event.currentTarget.classList.remove('drag-over');
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.currentTarget.classList.remove('drag-over');
        const draggedTaskId = event.dataTransfer.getData('text/plain');
        if (draggedTaskId) onMoveTo(draggedTaskId, task.id);
      }}
      className={`task-item ${task.completed ? 'completed' : ''} ${active ? 'is-focus-active' : ''}`}
      data-id={task.id}
      layout
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 24, transition: { duration: duration.fast } }}
      transition={springs.snappy}
    >
      <div className="task-left-section">
        <button
          className="custom-checkbox-btn"
          type="button"
          aria-label={`Mark ${task.title} ${task.completed ? 'not done' : 'done'}`}
          title={task.completed ? 'Mark uncompleted' : 'Mark completed'}
          aria-pressed={task.completed}
          onClick={() => onComplete(task.id)}
        >
          <motion.span initial={false} animate={{ scale: task.completed ? 1 : 0 }} transition={springs.pop}>
            <Check size={13} strokeWidth={3.5} />
          </motion.span>
        </button>
        <div className="task-info-group">
          <span className="task-text">{task.title}</span>
          <div className="task-tags-row">
            <span className={`task-category-tag pill-${task.category.toLowerCase()}`}>{task.category}</span>
            <span className={`task-priority-tag priority-${task.priority}`}>{task.priority}</span>
            {task.pomodoroCount > 0 && (
              <span
                className="task-pomo-tally"
                title={`${task.pomodoroCount} focus session${task.pomodoroCount === 1 ? '' : 's'} completed`}
              >
                <Timer size={12} aria-hidden="true" />{task.pomodoroCount}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions-group">
        <button
          className="btn-task-action"
          type="button"
          title="Move task up"
          aria-label={`Move ${task.title} up`}
          disabled={isFirst}
          onClick={() => onMove(-1)}
        >
          <ChevronUp size={15} />
        </button>
        <button
          className="btn-task-action"
          type="button"
          title="Move task down"
          aria-label={`Move ${task.title} down`}
          disabled={isLast}
          onClick={() => onMove(1)}
        >
          <ChevronDown size={15} />
        </button>
        <button
          className={`btn-task-action btn-focus-task ${active ? 'active' : ''}`}
          type="button"
          title={active ? 'Unpin focus task' : 'Focus on this task'}
          aria-label={active ? 'Unpin focus task' : `Focus on ${task.title}`}
          aria-pressed={active}
          onClick={() => onFocus(task.id)}
        >
          <Pin size={15} fill={active ? 'currentColor' : 'none'} />
        </button>
        <button
          className="btn-task-action btn-delete-task"
          type="button"
          title="Delete task"
          aria-label={`Delete ${task.title}`}
          onClick={() => onDelete(task.id)}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </motion.li>
  );
}
