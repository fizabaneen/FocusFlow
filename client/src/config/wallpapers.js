export const DEFAULT_WALLPAPER = { id: 'alpine', url: '/alpine-dusk.png', alt: 'Alpine Dusk', effect: 'snow', sound: 'lofiBeats' };

export const SCENES = [
  DEFAULT_WALLPAPER,
  { id: 'sirens', url: '/scenes/sirens-sea.svg', alt: 'Sirens’ Sea', sound: 'sirenSong' },
  { id: 'aurora', url: '/scenes/northern-lights.svg', alt: 'Northern Lights', effect: 'snow', sound: 'northernDrift' },
  { id: 'pines', url: '/scenes/rainy-pines.svg', alt: 'Rainy Pines', effect: 'rain', sound: 'softRain' },
  { id: 'shore', url: '/scenes/golden-shore.svg', alt: 'Golden Shore', sound: 'oceanWaves' },
  { id: 'desert', url: '/scenes/desert-camp.svg', alt: 'Desert Camp', sound: 'campfire' },
  { id: 'blossom', url: '/scenes/blossom-hill.svg', alt: 'Blossom Hill', effect: 'petals', sound: 'blossomKeys' },
  { id: 'study', url: '/night-study.png', alt: 'Midnight Study', sound: 'lofiBeats' },
  { id: 'winter', url: '/winter-night-scene.svg', alt: 'Snow Village', effect: 'snow', sound: 'campfire' },
  { id: 'mist', background: 'linear-gradient(150deg, #c4ddec, #f5edf3 60%, #e3d2ee)', alt: 'Morning Mist', tone: 'light', sound: 'blossomKeys' },
  { id: 'ripple', background: 'radial-gradient(ellipse at 20% 100%, #206671, #14344c 55%, #081626)', alt: 'Deep Water', tone: 'dark', sound: 'deepFocus' },
  { id: 'minimal', background: '#171824', alt: 'Graphite', tone: 'dark', sound: 'brownNoise' },
];

export function currentScene(store) {
  if (store.backdropMode === 'custom' && store.customBackground) {
    return { id: 'upload', url: store.customBackground, alt: 'My photo' };
  }
  if (store.backdropMode === 'minimal') return SCENES.find(({ id }) => id === 'minimal');
  return store.selectedWallpaper || DEFAULT_WALLPAPER;
}

export const FALLBACK_WALLPAPERS = [
  {
    id: 'space',
    url: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1920&q=85',
    alt: 'Deep space and distant stars',
  },
  DEFAULT_WALLPAPER,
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
