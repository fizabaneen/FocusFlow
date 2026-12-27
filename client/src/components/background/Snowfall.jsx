import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

const FRAME_MS = 1000 / 30;

function createFlake() {
  const depth = Math.random();
  return {
    x: Math.random(),
    y: Math.random(),
    radius: 0.7 + depth * 1.9,
    fall: 9 + depth * 22,
    sway: 4 + Math.random() * 10,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.25 + depth * 0.5,
  };
}

export default function Snowfall({ paused }) {
  const ref = useRef(null);
  const pausedRef = useRef(paused);
  const reduced = useReducedMotion();

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext('2d');
    if (!context) return undefined;
    let flakes = [];
    let frame;
    let last = 0;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(80, Math.round((canvas.width * canvas.height) / 16000));
      flakes = Array.from({ length: count }, createFlake);
    }

    function draw(now) {
      frame = window.requestAnimationFrame(draw);
      if (pausedRef.current || now - last < FRAME_MS) return;
      const elapsed = Math.min(0.1, (now - last) / 1000);
      last = now;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#fff';
      for (const flake of flakes) {
        flake.y += (flake.fall * elapsed) / canvas.height;
        if (flake.y > 1.02) {
          flake.y = -0.02;
          flake.x = Math.random();
        }
        context.globalAlpha = flake.alpha;
        context.beginPath();
        context.arc(
          flake.x * canvas.width + Math.sin(now / 2400 + flake.phase) * flake.sway,
          flake.y * canvas.height, flake.radius, 0, Math.PI * 2,
        );
        context.fill();
      }
    }

    resize();
    window.addEventListener('resize', resize);
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return reduced ? null : <canvas className="snowfall" ref={ref} />;
}
