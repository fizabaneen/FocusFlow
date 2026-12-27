import { useEffect, useState } from 'react';
import { DEFAULT_WALLPAPER } from '../../config/wallpapers.js';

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

export default function AmbientBackdrop({ scene, setTone, blurLevel, onError }) {
  const [failed, setFailed] = useState(null);
  const { url, background, tone } = scene;
  const source = failed === url ? DEFAULT_WALLPAPER.url : url;

  useEffect(() => {
    if (tone) setTone(tone);
  }, [tone, setTone]);

  function detectTone(event) {
    try {
      setTone(measureTone(event.currentTarget));
    } catch {
      setTone('shielded');
    }
  }

  return (
    <div className="backdrop" data-scene={scene.id} aria-hidden="true" style={{ background }}>
      {source && (
        <img key={source} src={source} alt="" style={blurLevel ? { filter: `blur(${blurLevel}px)`, transform: `scale(${1 + blurLevel / 200})` } : undefined}
          referrerPolicy="no-referrer" onLoad={detectTone}
          onError={() => {
            setFailed(url);
            onError('Wallpaper unavailable. Choose another scene.');
          }} />
      )}
    </div>
  );
}
