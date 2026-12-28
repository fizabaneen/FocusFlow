import { usePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useLayoutEffect, useId, useRef } from 'react';
import { DIALOG_EXIT_MS, prefersReducedMotion } from '../../config/motion.js';
import ToastViewport from './ToastViewport.jsx';

export default function Modal({ title, onClose, children, initialFocus, className = '', open = true }) {
  const ref = useRef(null);
  const id = useId();
  const pressedBackdrop = useRef(false);
  const closeTimer = useRef(0);
  const [isPresent, safeToRemove] = usePresence();
  const active = open && isPresent;

  useLayoutEffect(() => {
    if (!active) return undefined;
    const dialog = ref.current;
    window.clearTimeout(closeTimer.current);
    delete dialog.dataset.closing;
    if (!dialog.open) dialog.showModal();
    initialFocus?.current?.focus();
    return () => {
      dialog.dataset.closing = '';
      closeTimer.current = window.setTimeout(
        () => dialog.close(),
        prefersReducedMotion() ? 0 : DIALOG_EXIT_MS,
      );
    };
  }, [active, initialFocus]);

  useEffect(() => {
    if (isPresent) return undefined;
    const timer = window.setTimeout(safeToRemove, prefersReducedMotion() ? 0 : DIALOG_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [isPresent, safeToRemove]);

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-labelledby={id}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (event.target === event.currentTarget && !('closing' in event.currentTarget.dataset)) onClose();
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="sheet-body">
        <header className="sheet-header">
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon" aria-label={`Close ${title}`} onClick={onClose}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
      {active && <ToastViewport />}
    </dialog>
  );
}
