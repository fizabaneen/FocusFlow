import { createContext, useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { duration, springs } from '../../config/motion.js';

export const ToastContext = createContext({ toasts: [], onDismiss: () => {} });

export default function ToastViewport() {
  const { toasts, onDismiss } = useContext(ToastContext);
  return (
    <div className="toast-container" role="status" aria-live="polite" aria-relevant="additions">
      <AnimatePresence initial={false}>
        {toasts.map(({ id, message, action }) => (
          <motion.div
            className="toast"
            key={id}
            layout="position"
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96, transition: { duration: duration.fast } }}
            transition={springs.snappy}
            onClick={() => onDismiss(id)}
          >
            <span>{message}</span>
            {action && <button type="button" onClick={action.run}>{action.label}</button>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
