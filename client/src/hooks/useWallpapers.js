import { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.PROD
  ? ''
  : (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

const FALLBACK_WALLPAPERS = [
  {
    id: 'space',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=85',
    alt: 'Deep space and distant stars',
  },
  {
    id: 'night-sky',
    url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1920&q=85',
    alt: 'Night sky with a field of stars',
  },
  {
    id: 'city-night',
    url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1920&q=85',
    alt: 'Minimal city skyline after dark',
  },
  {
    id: 'neon-city',
    url: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1920&q=85',
    alt: 'Abstract neon-lit night scene',
  },
  {
    id: 'architecture',
    url: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1920&q=85',
    alt: 'Minimal modern architecture',
  },
  {
    id: 'blue-city',
    url: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?auto=format&fit=crop&w=1920&q=85',
    alt: 'Blue-toned city lights at night',
  },
];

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
