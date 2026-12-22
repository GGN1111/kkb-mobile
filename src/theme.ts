import { useColorScheme } from 'react-native';

/** Banana leaf and mango, shared by both color schemes. */
export const brand = {
  leaf: '#17512E',
  onLeaf: '#FFFFFF',
  onLeafMuted: '#CFE3CF',
  mango: '#FFB81C',
  onMango: '#1B2A1F',
};

const light = {
  background: '#F5F7EF',
  surface: '#FFFFFF',
  border: '#D6DCCB',
  text: '#17251B',
  textMuted: '#55614F',
  /** Selection and moving forward. Mango is kept for adding and sharing. */
  primary: '#1F6B3A',
  onPrimary: '#FFFFFF',
  danger: '#B3261E',
  okSurface: '#E1F0DF',
  warnSurface: '#FFEFC7',
};

const dark: typeof light = {
  background: '#0F1A13',
  surface: '#18261C',
  border: '#36493C',
  text: '#F1F5EC',
  textMuted: '#AEBCAD',
  primary: '#86D69D',
  onPrimary: '#0F2A18',
  danger: '#FFB4AB',
  okSurface: '#1D3B27',
  warnSurface: '#43361A',
};

export const palettes = { light, dark };

/** One color per friend, repeated for large groups. */
export const barkadaColors = [
  { background: '#6B3FA0', text: '#FFFFFF' }, // ube
  { background: '#C8371F', text: '#FFFFFF' }, // kamatis
  { background: '#1D6FA3', text: '#FFFFFF' }, // dagat
  { background: '#FFB81C', text: '#1B2A1F' }, // mangga
  { background: '#C2306B', text: '#FFFFFF' }, // halo-halo
  { background: '#2B7A43', text: '#FFFFFF' }, // dahon
  { background: '#8C4A1F', text: '#FFFFFF' }, // bibingka
  { background: '#4B5A63', text: '#FFFFFF' }, // gabi
] as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { md: 14 };

export const fontSize = { small: 14, body: 16, heading: 20, title: 26 };

/** Loaded in the root layout. Do not combine with fontWeight. */
export const displayFont = 'Baloo2_700Bold';

/** Smallest comfortable touch target. */
export const minTouchSize = 48;

/** Text size setting above which side-by-side controls stack instead. */
export const LARGE_TEXT_SCALE = 1.3;

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}
