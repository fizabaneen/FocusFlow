export const STORAGE_KEYS = {
  tasks: 'focusflow_tasks',
  settings: 'focusflow_settings',
  theme: 'focusflow_theme',
  persona: 'focusflow_persona',
  stats: 'focusflow_stats',
  soundEnabled: 'focusflow_sound_enabled',
  pianoVolume: 'focusflow_piano_volume',
  pianoTrack: 'focusflow_piano_track',
};

export const DEFAULT_SETTINGS = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  pianoTrack: '/assets/audio/piano.mp3',
  pianoVolume: 0.5,
};

export const AUDIO_TRACKS = [
  { value: '/assets/audio/piano.mp3', label: 'Luminbird — Nothing Like Home' },
  { value: '/assets/audio/steadfast.mp3', label: 'Brock Hewitt — Steadfast' },
];

export const PERSONAS = [
  { value: 'classic', label: 'Classic Noir' },
  { value: 'batman', label: 'Batman' },
  { value: 'superman', label: 'Superman' },
  { value: 'spiderman', label: 'Spider-Man' },
  { value: 'powerpuff', label: 'Powerpuff' },
  { value: 'doraemon', label: 'Doraemon' },
];

export const TASK_CATEGORIES = ['Work', 'Study', 'Personal', 'Creative'];
export const TASK_PRIORITIES = ['high', 'medium', 'low'];
export const TIMER_MODES = ['pomodoro', 'shortBreak', 'longBreak'];
export const RING_RADIUS = 145;
export const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function getDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

export function getModeTitle(mode) {
  if (mode === 'shortBreak') return 'Short Break';
  if (mode === 'longBreak') return 'Long Break';
  return 'Deep Focus';
}

export function normalizeTrack(track) {
  if (track?.includes('steadfast')) return '/assets/audio/steadfast.mp3';
  return '/assets/audio/piano.mp3';
}

export function createStarterTasks() {
  const now = Date.now();
  return [
    {
      id: 't-1',
      title: 'Design high-converting landing section',
      category: 'Creative',
      priority: 'high',
      completed: false,
      pomodoroCount: 1,
      createdAt: now - 3600000,
    },
    {
      id: 't-2',
      title: 'Review chapter 4 of deep work guide',
      category: 'Study',
      priority: 'medium',
      completed: false,
      pomodoroCount: 0,
      createdAt: now - 1800000,
    },
    {
      id: 't-3',
      title: 'Afternoon hydration & mindful walk',
      category: 'Personal',
      priority: 'low',
      completed: true,
      pomodoroCount: 1,
      createdAt: now - 7200000,
    },
  ];
}
