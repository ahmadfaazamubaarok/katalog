/**
 * Design tokens strictly following Duolingo Storybook aesthetic
 * Playful classroom mascot on white paper canvas
 */

export const Colors = {
  // Primary Duolingo-inspired palette
  eagerGreen: '#58cc02',
  eagerGreenDark: '#46a302',
  storybookGreen: '#d7ffb8',
  sparkBlue: '#1cb0f6',
  sparkBlueDark: '#1899d6',
  freshLeaf: '#a5ed6e',
  nightInk: '#000437',

  // Neutrals & Surfaces
  paperWhite: '#ffffff',
  surface: '#f7f7f7',
  charcoal: '#4b4b4b',
  pencilGray: '#777777',
  fadedGray: '#afafaf',
  border: '#e5e5e5',
  borderLight: '#f0f0f0',

  // Semantics & Socials
  danger: '#e50914',
  dangerDark: '#c40811',
  dangerSurface: '#fee8e8',
  warning: '#ff9900',
  warningSurface: '#fdf4e7',
  infoSurface: '#e8f0fe',
  info: '#4285f4',
  successSurface: '#e6f4ea',
  whatsappGreen: '#25D366',
  whatsappGreenDark: '#1EBE5D',
};

export const Radius = {
  sm: 8,
  md: 10,
  button: 12,
  card: 14,
  largeCard: 16,
  pill: 24,
  full: 9999,
};

export const Typography = {
  titleLarge: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: Colors.charcoal,
  },
  titleMedium: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.charcoal,
  },
  headline: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.charcoal,
  },
  body: {
    fontSize: 15,
    fontWeight: '500' as const,
    color: Colors.charcoal,
  },
  bodySmall: {
    fontSize: 13,
    fontWeight: '500' as const,
    color: Colors.pencilGray,
  },
  caption: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: Colors.pencilGray,
    letterSpacing: 0.5,
    textTransform: 'uppercase' as const,
  },
};
