import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { VISUAL_THEME_BY_ID } from '../../config/themes.js';
import { DEFAULT_WALLPAPER } from '../../config/wallpapers.js';

const PARTICLES = Array.from({ length: 42 }, (_, index) => ({
  x: ((index * 197 + 31) % 997) / 997,
  y: ((index * 379 + 17) % 991) / 991,
  phase: index * 0.73,
}));

function getAccentRgb(visualTheme) {
  const accent = VISUAL_THEME_BY_ID[visualTheme]?.accent || '#A5B4FC';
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
  isTimerRunning,
  customBackground,
  visualTheme,
  wallpapers,
  selectedWallpaper,
  onSelectWallpaper,
}) {
  const hudCanvasRef = useRef(null);

  useEffect(() => {
    if (!selectedWallpaper) {
      const defaultWallpaper = wallpapers.find(({ id }) => id === DEFAULT_WALLPAPER.id)
        || DEFAULT_WALLPAPER;
      onSelectWallpaper(defaultWallpaper);
    }
  }, [onSelectWallpaper, selectedWallpaper, wallpapers]);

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
    const accent = getAccentRgb(visualTheme);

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
  }, [isTimerRunning, mode, visualTheme]);

  const currentWallpaper = mode === 'custom'
    ? customBackground ? { id: 'custom-backdrop', url: customBackground } : null
    : selectedWallpaper || DEFAULT_WALLPAPER;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <>
      <div
        className="ambient-background"
        data-mode={mode}
        data-winter-scene={mode === 'wallpaper' && currentWallpaper?.id === DEFAULT_WALLPAPER.id}
        aria-hidden="true"
      >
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
