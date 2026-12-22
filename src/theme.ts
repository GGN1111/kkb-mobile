import { useColorScheme } from 'react-native';

const light = {
  background: '#F7F7F4',
  surface: '#FFFFFF',
  border: '#D9DAD3',
  text: '#1B1D1A',
  textMuted: '#5A5F57',
  primary: '#0B6B4F',
  onPrimary: '#FFFFFF',
  danger: '#B3261E',
};

const dark: typeof light = {
  background: '#121412',
  surface: '#1D201D',
  border: '#3A3F3A',
  text: '#F0F2EE',
  textMuted: '#A9AFA6',
  primary: '#6FD6B0',
  onPrimary: '#00382A',
  danger: '#F2B8B5',
};

export const palettes = { light, dark };

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

export const radius = { md: 12 };

export const fontSize = { small: 14, body: 16, heading: 18 };

/** Smallest comfortable touch target. */
export const minTouchSize = 48;

export function useTheme() {
  return useColorScheme() === 'dark' ? dark : light;
}
