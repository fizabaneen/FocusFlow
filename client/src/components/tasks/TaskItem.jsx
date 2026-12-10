import { motion } from 'framer-motion';
import { Check, Crosshair, Trash2 } from 'lucide-react';

export default function TaskItem({
  task,
  active,
  onComplete,
  onDelete,
  onFocus,
}) {
  return (
    <motion.li
      className={`task-item ${task.completed ? 'completed' : ''} ${active ? 'is-focus-active' : ''}`}
      data-id={task.id}
      layout
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: task.completed ? 0.55 : 1, y: 0, scale: task.completed ? 0.99 : 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.97 }}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.75 }}
    >
      <div className="task-left-section">
        <button
          className="custom-checkbox-btn"
          type="button"
          aria-label={task.completed ? 'Mark task uncompleted' : 'Mark task completed'}
          title={task.completed ? 'Mark uncompleted' : 'Mark completed'}
          aria-pressed={task.completed}
          onClick={() => onComplete(task.id)}
        >
          <Check size={13} strokeWidth={3.5} />
        </button>
        <div className="task-info-group">
          <span className="task-text">{task.title}</span>
          <div className="task-tags-row">
            <span className={`task-category-tag pill-${task.category.toLowerCase()}`}>{task.category}</span>
            <span className={`task-priority-tag priority-${task.priority}`}>{task.priority}</span>
            {task.pomodoroCount > 0 && (
              <span
                className="task-pomo-tally"
                title={`${task.pomodoroCount} focus sessions completed`}
              >
                {task.pomodoroCount}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="task-actions-group">
        <button
          className={`btn-task-action btn-focus-task ${active ? 'active' : ''}`}
          type="button"
          title={active ? 'Currently active focus' : 'Focus on this task'}
          aria-label="Set as active focus task"
          aria-pressed={active}
          onClick={() => onFocus(task.id)}
        >
          <Crosshair size={15} fill={active ? 'currentColor' : 'none'} />
        </button>
        <button
          className="btn-task-action btn-delete-task"
          type="button"
          title="Delete task"
          aria-label="Delete task"
          onClick={() => onDelete(task.id)}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </motion.li>
  );
}
