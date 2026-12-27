import { X } from 'lucide-react';
import { useLayoutEffect, useId, useRef } from 'react';
import ToastViewport from './ToastViewport.jsx';

export default function Modal({ title, onClose, children, initialFocus, className = '', open = true }) {
  const ref = useRef(null);
  const id = useId();
  const pressedBackdrop = useRef(false);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = ref.current;
    dialog.showModal();
    initialFocus?.current?.focus();
    return () => dialog.close();
  }, [initialFocus, open]);

  return (
    <dialog
      ref={ref}
      className={`sheet ${className}`}
      aria-labelledby={id}
      onCancel={(event) => {
        if (event.target === event.currentTarget) onClose();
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
      {open && <ToastViewport />}
    </dialog>
  );
}
