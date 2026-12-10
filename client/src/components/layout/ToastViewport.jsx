import { AnimatePresence, motion } from 'framer-motion';

export default function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="toast-container" aria-live="polite" aria-relevant="additions">
      <AnimatePresence>
        {toasts.map(({ id, message }) => (
          <motion.div
            className="toast"
            key={id}
            role="status"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={() => onDismiss(id)}
          >
            {message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
