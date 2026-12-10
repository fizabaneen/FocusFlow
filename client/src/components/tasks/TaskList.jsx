import { AnimatePresence } from 'framer-motion';
import { CircleCheck } from 'lucide-react';
import TaskItem from './TaskItem.jsx';

export default function TaskList({
  activeTaskId,
  tasks,
  onComplete,
  onDelete,
  onFocus,
}) {
  return (
    <div className="task-list-wrapper">
      {tasks.length > 0 ? (
        <ul className="task-list" aria-label="Task items">
          <AnimatePresence initial={false}>
            {tasks.map((task) => (
              <TaskItem
                active={task.id === activeTaskId}
                key={task.id}
                task={task}
                onComplete={onComplete}
                onDelete={onDelete}
                onFocus={onFocus}
              />
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <div className="empty-state">
          <div className="empty-illustration" aria-hidden="true">
            <CircleCheck size={42} strokeWidth={1.5} />
          </div>
          <h3 className="empty-title">All tasks completed!</h3>
          <p className="empty-desc">
            Your mind is clear and ready for flow. Add a new task above whenever you&apos;re ready.
          </p>
        </div>
      )}
    </div>
  );
}
