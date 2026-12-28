import { AnimatePresence, motion } from 'framer-motion';
import { CircleCheck } from 'lucide-react';
import { springs } from '../../config/motion.js';
import TaskItem from './TaskItem.jsx';

function emptyCopy(filter, hasTasks) {
  if (!hasTasks) return ['No tasks yet', 'Add one above, then pin it to your next focus session.'];
  if (filter === 'completed') return ['Nothing finished yet', 'Tasks you check off will show up here.'];
  return ['All tasks done', 'Take a real break, or add what comes next.'];
}

export default function TaskList({
  activeTaskId,
  filter,
  hasTasks,
  tasks,
  onComplete,
  onDelete,
  onFocus,
  onMove,
  onMoveTo,
}) {
  const [emptyTitle, emptyHint] = emptyCopy(filter, hasTasks);
  return (
    <div className="task-list-wrapper">
      <ul className="task-list" aria-label="Task items">
        <AnimatePresence initial={false} mode="popLayout">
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
              onMove={(direction) => onMove(index, direction)}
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
            transition={springs.snappy}
          >
            <div className="empty-illustration" aria-hidden="true">
              <CircleCheck size={42} strokeWidth={1.5} />
            </div>
            <h3 className="empty-title">{emptyTitle}</h3>
            <p className="empty-desc">{emptyHint}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
