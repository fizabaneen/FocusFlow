import { Router } from 'express';

const CACHE_TTL_MS = 10 * 60 * 1000;
const cache = new Map();
const pendingRequests = new Map();

const THEME_QUERIES = {
  classic: 'dark minimalist architecture night',
  stark: 'futuristic sci fi technology gold',
  spiderman: 'cyberpunk city red blue neon',
  batman: 'dark city night monochrome',
  vibranium: 'purple sci fi abstract neon',
  powerpuff: 'colorful futuristic neon abstract',
  doraemon: 'blue futuristic minimal technology',
};

const CURATED_WALLPAPERS = {
  space: {
    id: 'space',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=85',
    alt: 'Deep space and distant stars',
  },
  nightSky: {
    id: 'night-sky',
    url: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?auto=format&fit=crop&w=1920&q=85',
    alt: 'Night sky with a field of stars',
  },
  cityNight: {
    id: 'city-night',
    url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1920&q=85',
    alt: 'Minimal city skyline after dark',
  },
  neonCity: {
    id: 'neon-city',
    url: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1920&q=85',
    alt: 'Abstract neon-lit night scene',
  },
  architecture: {
    id: 'architecture',
    url: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1920&q=85',
    alt: 'Minimal modern architecture',
  },
  blueCity: {
    id: 'blue-city',
    url: 'https://images.unsplash.com/photo-1480796927426-f609979314bd?auto=format&fit=crop&w=1920&q=85',
    alt: 'Blue-toned city lights at night',
  },
};

const FALLBACKS_BY_THEME = {
  classic: ['space', 'nightSky', 'architecture'],
  stark: ['space', 'architecture', 'cityNight'],
  spiderman: ['neonCity', 'blueCity', 'cityNight'],
  batman: ['cityNight', 'architecture', 'nightSky'],
  vibranium: ['space', 'neonCity', 'nightSky'],
  powerpuff: ['neonCity', 'blueCity', 'architecture'],
  doraemon: ['blueCity', 'space', 'architecture'],
};

const router = Router();

function getCuratedWallpapers(theme) {
  return FALLBACKS_BY_THEME[theme].map((wallpaperId) => CURATED_WALLPAPERS[wallpaperId]);
}

function normalizePexelsPhoto(photo) {
  const imageUrl = photo?.src?.large2x || photo?.src?.landscape;
  if (!imageUrl) return null;

  try {
    const parsedUrl = new URL(imageUrl);
    if (parsedUrl.protocol !== 'https:' || parsedUrl.hostname !== 'images.pexels.com') return null;
  } catch {
    return null;
  }

  return {
    id: `pexels-${photo.id}`,
    url: imageUrl,
    alt: photo.alt || 'High-resolution ambient wallpaper',
  };
}

async function requestPexelsWallpapers(theme, apiKey) {
  const url = new URL('https://api.pexels.com/v1/search');
  url.searchParams.set('query', THEME_QUERIES[theme]);
  url.searchParams.set('orientation', 'landscape');
  url.searchParams.set('size', 'large');
  url.searchParams.set('per_page', '8');

  const response = await fetch(url, {
    headers: { Authorization: apiKey },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Pexels responded with HTTP ${response.status}`);
  }

  const payload = await response.json();
  const wallpapers = Array.isArray(payload.photos)
    ? payload.photos.map(normalizePexelsPhoto).filter(Boolean)
    : [];

  if (wallpapers.length === 0) {
    return { theme, source: 'curated', wallpapers: getCuratedWallpapers(theme) };
  }

  return { theme, source: 'pexels', wallpapers };
}

router.get('/wallpapers', async (request, response) => {
  const theme = request.query.theme;
  if (typeof theme !== 'string' || !Object.hasOwn(THEME_QUERIES, theme)) {
    return response.status(400).json({ error: 'A supported theme is required' });
  }

  const apiKey = process.env.PEXELS_API_KEY?.trim();
  if (!apiKey) {
    response.set('Cache-Control', 'public, max-age=3600');
    return response.json({ theme, source: 'curated', wallpapers: getCuratedWallpapers(theme) });
  }

  const cached = cache.get(theme);
  if (cached && cached.expiresAt > Date.now()) {
    response.set('Cache-Control', 'public, max-age=300');
    return response.json(cached.data);
  }

  let pending = pendingRequests.get(theme);
  if (!pending) {
    pending = requestPexelsWallpapers(theme, apiKey);
    pendingRequests.set(theme, pending);
  }

  try {
    const data = await pending;
    cache.set(theme, { data, expiresAt: Date.now() + CACHE_TTL_MS });
    response.set('Cache-Control', 'public, max-age=300');
    return response.json(data);
  } catch (error) {
    console.error('Pexels wallpaper request failed:', error);
    const data = { theme, source: 'curated', wallpapers: getCuratedWallpapers(theme) };
    cache.set(theme, { data, expiresAt: Date.now() + CACHE_TTL_MS });
    response.set('Cache-Control', 'public, max-age=300');
    return response.json(data);
  } finally {
    pendingRequests.delete(theme);
  }
});

export default router;
