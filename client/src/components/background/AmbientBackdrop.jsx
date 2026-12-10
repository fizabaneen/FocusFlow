import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { getTheme } from '../../config/themes.js';

const API_BASE_URL = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const PARTICLES = Array.from({ length: 42 }, (_, index) => ({
  x: ((index * 197 + 31) % 997) / 997,
  y: ((index * 379 + 17) % 991) / 991,
  phase: index * 0.73,
}));
const FALLBACK_WALLPAPERS = [
  {
    id: 'fallback-space',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'fallback-night-sky',
    url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'fallback-architecture',
    url: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1920&q=85',
  },
];

function getAccentRgb(persona) {
  const accent = getTheme(persona)?.accent || '#E63946';
  return [
    Number.parseInt(accent.slice(1, 3), 16),
    Number.parseInt(accent.slice(3, 5), 16),
    Number.parseInt(accent.slice(5, 7), 16),
  ].join(', ');
}

export default function AmbientBackdrop({
  canvasRef,
  mode,
  blurLevel,
  persona,
  isTimerRunning,
}) {
  const hudCanvasRef = useRef(null);
  const [wallpapers, setWallpapers] = useState([]);
  const [wallpaperIndex, setWallpaperIndex] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ theme: persona });

    async function loadWallpapers() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/wallpapers?${query}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Wallpaper request failed with HTTP ${response.status}`);
        }

        const payload = await response.json();
        if (!Array.isArray(payload.wallpapers)) {
          throw new Error('Wallpaper service returned an invalid response');
        }

        setWallpapers(payload.wallpapers.filter((wallpaper) => (
          typeof wallpaper.url === 'string' && typeof wallpaper.id === 'string'
        )));
        setWallpaperIndex(0);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setWallpapers(FALLBACK_WALLPAPERS);
          setWallpaperIndex(0);
          console.error('Unable to load ambient wallpapers:', error);
        }
      }
    }

    loadWallpapers();
    return () => controller.abort();
  }, [persona]);

  useEffect(() => {
    if (mode === 'minimal' || wallpapers.length < 2) return undefined;
    const interval = window.setInterval(() => {
      setWallpaperIndex((current) => (current + 1) % wallpapers.length);
    }, 18000);
    return () => window.clearInterval(interval);
  }, [mode, wallpapers.length]);

  useEffect(() => {
    document.documentElement.style.setProperty('--glass-blur-level', `${blurLevel}px`);
  }, [blurLevel]);

  useEffect(() => {
    const canvas = hudCanvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context || mode !== 'wallpaper') return undefined;

    let frameId = 0;
    let width = 0;
    let height = 0;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const accent = getAccentRgb(persona);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const draw = (timestamp) => {
      context.clearRect(0, 0, width, height);
      const pulse = isTimerRunning && !reducedMotion
        ? 0.5 + Math.sin(timestamp / 680) * 0.5
        : 0.16;

      context.beginPath();
      for (let x = 0; x <= width; x += 72) {
        context.moveTo(x, 0);
        context.lineTo(x, height);
      }
      for (let y = 0; y <= height; y += 72) {
        context.moveTo(0, y);
        context.lineTo(width, y);
      }
      context.strokeStyle = `rgba(${accent}, ${0.025 + pulse * 0.035})`;
      context.lineWidth = 1;
      context.stroke();

      PARTICLES.forEach((particle) => {
        const particlePulse = isTimerRunning && !reducedMotion
          ? 0.5 + Math.sin(timestamp / 540 + particle.phase) * 0.5
          : 0.2;
        const radius = 0.7 + particlePulse * 1.2;
        context.beginPath();
        context.arc(particle.x * width, particle.y * height, radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(${accent}, ${0.08 + particlePulse * 0.2})`;
        context.fill();
      });

      if (isTimerRunning && !reducedMotion) {
        frameId = window.requestAnimationFrame(draw);
      }
    };

    const handleResize = () => {
      resize();
      if (!isTimerRunning || reducedMotion) draw(performance.now());
    };

    resize();
    window.addEventListener('resize', handleResize);
    draw(performance.now());

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(frameId);
      context.clearRect(0, 0, width, height);
    };
  }, [isTimerRunning, mode, persona]);

  const currentWallpaper = wallpapers[wallpaperIndex];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <>
      <div className="ambient-background" data-mode={mode} aria-hidden="true">
        <AnimatePresence initial={false}>
          {mode !== 'minimal' && currentWallpaper && (
            <motion.img
              key={currentWallpaper.id}
              className="ambient-wallpaper-image"
              src={currentWallpaper.url}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0.1 : 1.4, ease: 'easeInOut' }}
            />
          )}
        </AnimatePresence>
        <div className="ambient-wallpaper-overlay" />
        <div className="ambient-glow glow-top-left" />
        <div className="ambient-glow glow-bottom-right" />
        <div className="ambient-glow glow-center" />
        <canvas ref={hudCanvasRef} className="ambient-hud-canvas" />
      </div>
      <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
    </>
  );
}
