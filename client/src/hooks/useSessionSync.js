import { useEffect } from 'react';
import { createId, storage } from '../config/storage.js';
import { useFocusStore } from '../store/useFocusStore.js';

const api = import.meta.env.PROD ? '' : (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

function deviceToken() {
  const key = 'focusflow-device-token';
  const saved = storage.getItem(key);
  if (saved) return saved;
  const token = createId();
  storage.setItem(key, token);
  return token;
}

export function useSessionSync(notify) {
  const pending = useFocusStore((state) => state.sessions.find((session) => !session.synced));
  const markSynced = useFocusStore((state) => state.markSynced);

  useEffect(() => {
    function storageError() {
      notify('Browser storage unavailable. Changes may be lost on reload.');
    }
    window.addEventListener('focusflow-storage-full', storageError, { once: true });
    return () => window.removeEventListener('focusflow-storage-full', storageError);
  }, [notify]);

  useEffect(() => {
    if (!pending) return;
    const { id, completedAt, minutes, category } = pending;
    const controller = new AbortController();
    let retry;
    let delay = 5000;
    let busy = false;

    async function upload() {
      if (busy || !navigator.onLine) return;
      clearTimeout(retry);
      busy = true;
      try {
        const response = await fetch(api + '/api/sessions', {
          method: 'POST',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + deviceToken() },
          body: JSON.stringify({ id, completedAt, minutes, category }),
        });
        if (!response.ok || (await response.json()).session?.id !== id) throw new Error('Sync failed');
        if (!controller.signal.aborted) markSynced(id);
      } catch {
        if (!controller.signal.aborted) {
          retry = setTimeout(upload, delay);
          delay = Math.min(delay * 2, 300000);
        }
      } finally {
        busy = false;
      }
    }

    upload();
    window.addEventListener('online', upload);
    return () => {
      controller.abort();
      clearTimeout(retry);
      window.removeEventListener('online', upload);
    };
  }, [markSynced, pending]);
}
