function rgba(hex, alpha = 0.14) {
  const value = hex.replace('#', '');
  const red = Number.parseInt(value.slice(0, 2), 16);
  const green = Number.parseInt(value.slice(2, 4), 16);
  const blue = Number.parseInt(value.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function createTheme({
  value,
  label,
  description,
  icon,
  preferredTheme,
  accent,
  secondaryAccent,
  tertiaryAccent,
  badgeWork,
}) {
  return {
    value,
    label,
    description,
    icon,
    preferredTheme,
    accent,
    secondaryAccent,
    tertiaryAccent,
    swatches: [accent, secondaryAccent, tertiaryAccent],
    tokens: {
      '--accent-purple': accent,
      '--accent-purple-light': rgba(accent),
      '--accent-green': secondaryAccent,
      '--accent-green-light': rgba(secondaryAccent),
      '--accent-pink': tertiaryAccent,
      '--accent-pink-light': rgba(tertiaryAccent),
      '--accent-orange': tertiaryAccent,
      '--card-border-focus': accent,
      '--glow-1': rgba(accent, 0.14),
      '--glow-2': rgba(secondaryAccent, 0.1),
      '--glow-3': rgba(tertiaryAccent, 0.08),
      '--badge-work-bg': rgba(badgeWork || accent, 0.18),
      '--badge-work-text': accent,
    },
  };
}

export const THEMES = [
  createTheme({
    value: 'classic',
    label: 'Classic Noir',
    description: 'Matte black · crimson',
    icon: 'Timer',
    preferredTheme: 'dark',
    accent: '#E63946',
    secondaryAccent: '#E63946',
    tertiaryAccent: '#E63946',
  }),
  createTheme({
    value: 'stark',
    label: 'Stark HUD',
    description: 'Crimson · arc gold',
    icon: 'Zap',
    preferredTheme: 'dark',
    accent: '#E11D48',
    secondaryAccent: '#F59E0B',
    tertiaryAccent: '#F59E0B',
  }),
  createTheme({
    value: 'spiderman',
    label: 'Web-Slinger',
    description: 'Web-red · electric blue',
    icon: 'Crosshair',
    preferredTheme: 'dark',
    accent: '#EF4444',
    secondaryAccent: '#3B82F6',
    tertiaryAccent: '#3B82F6',
  }),
  createTheme({
    value: 'batman',
    label: 'Dark Knight',
    description: 'Tactical gray · bat-yellow',
    icon: 'Shield',
    preferredTheme: 'dark',
    accent: '#FACC15',
    secondaryAccent: '#94A3B8',
    tertiaryAccent: '#FACC15',
  }),
  createTheme({
    value: 'vibranium',
    label: 'Vibranium Pulse',
    description: 'Midnight · neon violet',
    icon: 'Atom',
    preferredTheme: 'dark',
    accent: '#8B5CF6',
    secondaryAccent: '#A78BFA',
    tertiaryAccent: '#C4B5FD',
  }),
  createTheme({
    value: 'powerpuff',
    label: 'Powerpuff',
    description: 'Pink · cyan · lime',
    icon: 'Sparkles',
    preferredTheme: 'light',
    accent: '#EC4899',
    secondaryAccent: '#06B6D4',
    tertiaryAccent: '#84CC16',
  }),
  createTheme({
    value: 'doraemon',
    label: 'Robo-Cat',
    description: 'Sky blue · red · bell yellow',
    icon: 'Bot',
    preferredTheme: 'light',
    accent: '#0284C7',
    secondaryAccent: '#DC2626',
    tertiaryAccent: '#EAB308',
  }),
];

export const THEME_BY_ID = Object.fromEntries(THEMES.map((theme) => [theme.value, theme]));
export const PERSONAS = THEMES.map(({ value, label }) => ({ value, label }));

export function getTheme(value) {
  return THEME_BY_ID[value];
}

export function resolvePersona(value) {
  if (value === 'superman') return 'stark';
  return THEME_BY_ID[value] ? value : 'classic';
}

export function applyThemeTokens(value) {
  const theme = THEME_BY_ID[resolvePersona(value)];
  const root = document.documentElement;
  root.dataset.persona = theme.value;
  Object.entries(theme.tokens).forEach(([name, tokenValue]) => {
    root.style.setProperty(name, tokenValue);
  });
}
