/**
 * Vaani Design System theme settings.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  primary: '#1A1A2E',
  accent: '#E94560',
  background: '#F8F9FA',
  cardBackground: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6C757D',
  success: '#25D366',
  border: '#E2E8F0',
  white: '#FFFFFF',

  light: {
    text: '#1A1A2E',
    background: '#F8F9FA',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E2E8F0',
    textSecondary: '#6C757D',
    primary: '#1A1A2E',
    accent: '#E94560',
    success: '#25D366',
  },
  dark: {
    text: '#F8F9FA',
    background: '#1A1A2E',
    backgroundElement: '#161625',
    backgroundSelected: '#2A2A44',
    textSecondary: '#A0AEC0',
    primary: '#E94560',
    accent: '#E94560',
    success: '#25D366',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  heading: 'Poppins_600SemiBold',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodyBold: 'Inter_700Bold',
  sans: Platform.select({
    ios: 'system-ui',
    default: 'normal',
    web: 'var(--font-display)',
  }),
  mono: Platform.select({
    ios: 'ui-monospace',
    default: 'monospace',
    web: 'var(--font-mono)',
  }),
};

export const Spacing = {
  half: 4,
  one: 8,
  two: 12,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

