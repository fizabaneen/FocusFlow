import { useEffect, useState } from 'react';
import { FALLBACK_WALLPAPERS } from '../config/wallpapers.js';

const API_BASE_URL = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function useWallpapers(persona) {
  const [wallpapers, setWallpapers] = useState([]);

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

        const library = payload.wallpapers.filter((wallpaper) => (
          typeof wallpaper.id === 'string'
          && typeof wallpaper.url === 'string'
          && wallpaper.url.startsWith('https://')
        ));
        setWallpapers(library.length ? library : FALLBACK_WALLPAPERS);
      } catch (error) {
        if (error.name !== 'AbortError') {
          setWallpapers(FALLBACK_WALLPAPERS);
          console.error('Unable to load ambient wallpapers:', error);
        }
      }
    }

    loadWallpapers();
    return () => controller.abort();
  }, [persona]);

  return wallpapers;
}
