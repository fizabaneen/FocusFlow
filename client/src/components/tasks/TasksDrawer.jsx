import { AnimatePresence, motion } from 'framer-motion';
import { ListTodo, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function TasksDrawer({
  isOpen,
  activeTaskCount,
  inputRef,
  onOpen,
  onClose,
  children,
}) {
  const triggerRef = useRef(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) triggerRef.current?.focus();
      wasOpenRef.current = false;
      return undefined;
    }

    wasOpenRef.current = true;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [inputRef, isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        className="tasks-drawer-trigger"
        type="button"
        aria-label={`Open tasks, ${activeTaskCount} active`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'tasks-drawer' : undefined}
        onClick={onOpen}
      >
        <ListTodo size={18} aria-hidden="true" />
        <span>Tasks</span>
        <span className="tasks-trigger-count" aria-hidden="true">{activeTaskCount}</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="tasks-drawer-overlay"
            role="presentation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) onClose();
            }}
          >
            <motion.aside
              className="tasks-drawer"
              id="tasks-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="tasks-drawer-title"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <header className="tasks-drawer-header">
                <div>
                  <h2 id="tasks-drawer-title">Tasks</h2>
                  <span>{activeTaskCount} active</span>
                </div>
                <button
                  className="tasks-drawer-close"
                  type="button"
                  aria-label="Close tasks drawer"
                  onClick={onClose}
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </header>
              {children}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
