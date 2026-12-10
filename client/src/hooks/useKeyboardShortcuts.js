import { useEffect } from 'react';

export function useKeyboardShortcuts({
  isRunning,
  onToggleTimer,
  onReset,
  onSkip,
  onCloseSettings,
  taskInputRef,
}) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseSettings();
        return;
      }

      const target = event.target;
      const isTyping = target instanceof HTMLElement
        && (['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName) || target.isContentEditable);
      if (isTyping || event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.code === 'Space') {
        event.preventDefault();
        onToggleTimer(isRunning);
      } else if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        onReset();
      } else if (event.key.toLowerCase() === 's') {
        event.preventDefault();
        onSkip();
      } else if (event.key === '/') {
        event.preventDefault();
        taskInputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, onCloseSettings, onReset, onSkip, onToggleTimer, taskInputRef]);
}
