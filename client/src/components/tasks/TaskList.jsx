import { AnimatePresence, motion } from 'framer-motion';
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
      <AnimatePresence initial={false}>
        {tasks.length === 0 && (
          <motion.div
            className="empty-state"
            key="empty-state"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <div className="empty-illustration" aria-hidden="true">
              <CircleCheck size={42} strokeWidth={1.5} />
            </div>
            <h3 className="empty-title">All tasks completed!</h3>
            <p className="empty-desc">
              Your mind is clear and ready for flow. Add a new task above whenever you&apos;re ready.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
