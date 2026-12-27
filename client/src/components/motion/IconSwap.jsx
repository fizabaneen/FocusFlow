import { AnimatePresence, motion } from 'framer-motion';
import { duration } from '../../config/motion.js';

export default function IconSwap({ id, children }) {
  return (
    <span className="icon-swap" aria-hidden="true">
      <AnimatePresence initial={false}>
        <motion.span
          key={id}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          transition={{ duration: duration.fast }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
