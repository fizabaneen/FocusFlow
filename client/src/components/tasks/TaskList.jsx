import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck } from 'lucide-react';
import TaskItem from './TaskItem.jsx';

export default function TaskList({
  activeTaskId,
  tasks,
  onComplete,
  onDelete,
  onFocus,
  onMove,
  onMoveTo,
}) {
  return (
    <div className="task-list-wrapper">
      <ul className="task-list" aria-label="Task items">
        <AnimatePresence initial={false}>
          {tasks.map((task, index) => (
            <TaskItem
              active={task.id === activeTaskId}
              key={task.id}
              task={task}
              isFirst={index === 0}
              isLast={index === tasks.length - 1}
              onComplete={onComplete}
              onDelete={onDelete}
              onFocus={onFocus}
              onMove={onMove}
              onMoveTo={onMoveTo}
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
