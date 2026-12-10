import { useCallback, useEffect, useRef } from 'react';

const COLORS = ['#E63946', '#FFFFFF', '#0A0A0A', '#262626'];

export function useConfetti() {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const frameRef = useRef(0);
  const animateRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return undefined;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.35;
        particle.vx *= 0.99;
        particle.rotation += particle.rotSpeed;
        particle.alpha -= particle.decay;
        if (particle.alpha <= 0 || particle.y > canvas.height) return false;

        context.save();
        context.translate(particle.x, particle.y);
        context.rotate((particle.rotation * Math.PI) / 180);
        context.fillStyle = particle.color;
        context.globalAlpha = particle.alpha;
        context.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size * 0.6);
        context.restore();
        return true;
      });

      if (particlesRef.current.length > 0) {
        frameRef.current = window.requestAnimationFrame(animate);
      } else {
        frameRef.current = 0;
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    };
    animateRef.current = animate;

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    };
  }, []);

  const burst = useCallback((count = 70) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    for (let index = 0; index < count; index += 1) {
      particlesRef.current.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 300,
        y: canvas.height / 3 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 12,
        vy: -Math.random() * 10 - 4,
        size: Math.random() * 8 + 4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.01,
      });
    }

    if (!frameRef.current && animateRef.current) {
      frameRef.current = window.requestAnimationFrame(animateRef.current);
    }
  }, []);

  return { canvasRef, burst };
}
