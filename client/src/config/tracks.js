export const TRACKS = [
  { id: 'lofiBeats', group: 'Music', label: 'Lo-fi beats', detail: 'Mellow keys, soft drums', volume: 0.45 },
  { id: 'sirenSong', group: 'Music', label: 'Siren song', detail: 'Inspired by The Odyssey', volume: 0.28 },
  { id: 'northernDrift', group: 'Music', label: 'Northern drift', detail: 'Slow, glowing pads', volume: 0.32 },
  { id: 'blossomKeys', group: 'Music', label: 'Blossom strings', detail: 'Sparse plucked melody', volume: 0.4 },
  { id: 'deepFocus', group: 'Music', label: 'Deep focus', detail: 'Binaural, use headphones', volume: 0.25 },
  { id: 'softRain', group: 'Ambience', label: 'Soft rain', detail: 'Gentle pink noise', volume: 0.35 },
  { id: 'oceanWaves', group: 'Ambience', label: 'Ocean waves', detail: 'Slow rolling surf', volume: 0.4 },
  { id: 'campfire', group: 'Ambience', label: 'Campfire', detail: 'Warm crackle', volume: 0.4 },
  { id: 'brownNoise', group: 'Ambience', label: 'Brown noise', detail: 'Low, steady hush', volume: 0.18 },
];

export const ODYSSEY_SIRENS = {
  videoId: '2_-XPMYQmXc',
  title: 'Sirens (The Odyssey)',
  credit: 'Ludwig Göransson · YouTube',
};

export const TRACK_GROUPS = ['Music', 'Ambience'];
export const DEFAULT_VOLUMES = Object.fromEntries(TRACKS.map(({ id, volume }) => [id, volume]));

export function trackForScene(scene) {
  return TRACKS.find(({ id }) => id === scene?.sound) || TRACKS[0];
}
