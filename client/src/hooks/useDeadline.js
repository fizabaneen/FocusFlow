import { useEffect, useCallback } from 'react';

export function useDeadline(running, deadlineRef, onTick, onComplete) {
  const tick = useCallback(() => {
    const end = deadlineRef.current;
    if (end == null) return;
    const seconds = (end - Date.now()) / 1000;
    if (seconds > 0) {
      onTick(seconds);
    } else {
      deadlineRef.current = null;
      onComplete(end);
    }
  }, [deadlineRef, onComplete, onTick]);

  useEffect(() => {
    if (!running) return;
    let frame;
    let worker;
    let fallback;
    function draw() {
      tick();
      frame = window.requestAnimationFrame(draw);
    }
    function wake() {
      if (document.hidden) tick();
    }
    function startFallback() {
      worker?.terminate();
      fallback = window.setInterval(wake, 500);
    }

    try {
      if (!navigator.onLine) {
        startFallback();
      } else {
        worker = new Worker(new URL('./timer.worker.js', import.meta.url), { type: 'module' });
        worker.onmessage = wake;
        worker.onerror = startFallback;
        worker.postMessage('start');
      }
    } catch {
      startFallback();
    }
    frame = window.requestAnimationFrame(draw);
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pageshow', tick);
    return () => {
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pageshow', tick);
      window.cancelAnimationFrame(frame);
      worker?.terminate();
      window.clearInterval(fallback);
    };
  }, [running, tick]);
}
