import { createContext, useContext } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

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
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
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
