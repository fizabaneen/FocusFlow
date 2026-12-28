import { useEffect } from 'react';

export function useKeyboardShortcuts({ flow, modal, open, zen, toggleZen }) {
  const { toggleTimer, resetTimer, skipTimer } = flow;
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (modal || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target.closest?.('input, select, textarea, [contenteditable="true"]')) return;
      const key = event.key.toLowerCase();
      if (key === 'z' || (zen && key === 'escape')) toggleZen();
      else if (event.code === 'Space') {
        if (event.target.closest?.('button')) return;
        toggleTimer();
      } else if (key === 'r') resetTimer();
      else if (key === 's') skipTimer();
      else if (key === '?' && !zen) open('shortcuts');
      else if (key === '/' && !zen) open('tasks');
      else return;
      event.preventDefault();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [modal, open, resetTimer, skipTimer, toggleTimer, toggleZen, zen]);
}
