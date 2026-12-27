import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { duration } from '../../config/motion.js';
import { DEFAULT_WALLPAPER } from '../../config/wallpapers.js';
import Particles from './Particles.jsx';

function measureTone(image) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 8;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, 8, 8);
  const pixels = ctx.getImageData(0, 0, 8, 8).data;
  let sum = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    sum += pixels[i] * 0.2126 + pixels[i + 1] * 0.7152 + pixels[i + 2] * 0.0722;
  }
  return sum / 64 > 145 ? 'light' : 'dark';
}

function SceneImage({ source, blurLevel, onReady, onError }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.img
      src={source}
      alt=""
      referrerPolicy="no-referrer"
      style={{ filter: blurLevel ? `blur(${blurLevel}px)` : 'none', scale: 1 + blurLevel / 200 }}
      initial={{ opacity: 0 }}
      animate={{ opacity: loaded ? 1 : 0 }}
      exit={{ opacity: 0, transition: { duration: duration.slow, delay: duration.normal } }}
      transition={{ duration: duration.slow }}
      onLoad={(event) => {
        setLoaded(true);
        onReady(event.currentTarget);
      }}
      onError={onError}
    />
  );
}

export default function AmbientBackdrop({ scene, setTone, blurLevel, effects, paused, onError }) {
  const [failed, setFailed] = useState(null);
  const { url, background, tone } = scene;
  const source = failed === url ? DEFAULT_WALLPAPER.url : url;

  useEffect(() => {
    if (tone) setTone(tone);
  }, [tone, setTone]);

  function detectTone(image) {
    try {
      setTone(measureTone(image));
    } catch {
      setTone('shielded');
    }
  }

  return (
    <div className="backdrop" data-scene={scene.id} aria-hidden="true" style={{ background }}>
      <AnimatePresence>
        {source && (
          <SceneImage key={source} source={source} blurLevel={blurLevel} onReady={detectTone}
            onError={() => {
              setFailed(url);
              onError('Wallpaper unavailable. Choose another scene.');
            }} />
        )}
      </AnimatePresence>
      {effects && scene.effect && <Particles effect={scene.effect} paused={paused} />}
    </div>
  );
}
