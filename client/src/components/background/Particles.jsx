import { useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';

const FRAME_MS = 1000 / 30;

const STYLES = {
  snow: { area: 16000, limit: 80, color: '#fff', size: [0.7, 1.9], fall: [9, 22], sway: 10, alpha: [0.25, 0.5] },
  rain: { area: 14000, limit: 100, color: '#cfe3e0', size: [9, 14], fall: [420, 320], sway: 0, alpha: [0.1, 0.2] },
  petals: { area: 42000, limit: 34, color: '#ee8fae', size: [2.6, 3], fall: [16, 22], sway: 34, alpha: [0.5, 0.4] },
};

function drawParticle(context, effect, particle, x, y, now) {
  context.beginPath();
  if (effect === 'rain') {
    context.rect(x, y, 1, particle.size);
  } else if (effect === 'petals') {
    const angle = now / 1700 + particle.phase;
    context.ellipse(x, y, particle.size, particle.size * (0.35 + 0.3 * Math.abs(Math.cos(angle))), angle, 0, Math.PI * 2);
  } else {
    context.arc(x, y, particle.size, 0, Math.PI * 2);
  }
  context.fill();
}

export default function Particles({ effect, paused }) {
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
    const style = STYLES[effect];
    let particles = [];
    let frame;
    let last = 0;

    function create() {
      const depth = Math.random();
      const between = ([base, range]) => base + depth * range;
      return {
        x: Math.random(),
        y: Math.random(),
        size: between(style.size),
        fall: between(style.fall),
        sway: style.sway * (0.4 + Math.random() * 0.8),
        phase: Math.random() * Math.PI * 2,
        alpha: between(style.alpha),
      };
    }

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(style.limit, Math.round((canvas.width * canvas.height) / style.area));
      particles = Array.from({ length: count }, create);
    }

    function draw(now) {
      frame = window.requestAnimationFrame(draw);
      if (pausedRef.current || now - last < FRAME_MS) return;
      const elapsed = Math.min(0.1, (now - last) / 1000);
      last = now;
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = style.color;
      for (const particle of particles) {
        particle.y += (particle.fall * elapsed) / canvas.height;
        if (particle.y > 1.02) {
          particle.y = -0.02;
          particle.x = Math.random();
        }
        context.globalAlpha = particle.alpha;
        const x = particle.x * canvas.width + Math.sin(now / 2400 + particle.phase) * particle.sway;
        drawParticle(context, effect, particle, x, particle.y * canvas.height, now);
      }
    }

    resize();
    window.addEventListener('resize', resize);
    frame = window.requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(frame);
    };
  }, [effect, reduced]);

  return reduced ? null : <canvas className="particles" ref={ref} />;
}
