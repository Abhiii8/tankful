import { FuelKey, FuelMeta } from '../types';

export const FUELS: Record<FuelKey, FuelMeta> = {
  petrol: { label: 'Petrol', unit: 'L', eff: 'km/l', priceHint: '103.50', colorKey: 'petrol' },
  diesel: { label: 'Diesel', unit: 'L', eff: 'km/l', priceHint: '90.00', colorKey: 'diesel' },
  cng: { label: 'CNG', unit: 'kg', eff: 'km/kg', priceHint: '76.50', colorKey: 'cng' },
  lpg: { label: 'LPG', unit: 'L', eff: 'km/l', priceHint: '60.00', colorKey: 'lpg' },
  ev: { label: 'Electric', unit: 'kWh', eff: 'km/kWh', priceHint: '18.00', colorKey: 'ev' },
};

export const THEMES: Record<FuelKey | 'all', [string, string]> = {
  petrol: ['#f04e1f', '#ff9f1c'],
  diesel: ['#1f5eff', '#22b8f0'],
  cng: ['#0b9c63', '#7fd13b'],
  lpg: ['#7b3cff', '#e0479e'],
  ev: ['#0596b5', '#2fd6a0'],
  all: ['#3b4a6b', '#7d8fb3'],
};

export interface Palette {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  muted: string;
  line: string;
  night: string;
  night2: string;
  odo: string;
  onNight: string;
  onNightMuted: string;
  good: string;
  goodSoft: string;
  bad: string;
  badSoft: string;
  warn: string;
  petrol: string;
  diesel: string;
  cng: string;
  lpg: string;
  ev: string;
  isDark: boolean;
}

export const LIGHT_PALETTE: Palette = {
  bg: '#f1f3f9',
  surface: '#ffffff',
  surface2: '#eef1f7',
  ink: '#0f1626',
  muted: '#626d84',
  line: '#e2e6ef',
  night: '#0e1528',
  night2: '#18223d',
  odo: '#0e1528',
  onNight: '#f3f6ff',
  onNightMuted: '#9aa6c4',
  good: '#0f9d63',
  goodSoft: '#dcf5ea',
  bad: '#d9364f',
  badSoft: '#fde4e8',
  warn: '#b5640a',
  petrol: '#f25a24',
  diesel: '#2f6bff',
  cng: '#10a46b',
  lpg: '#8b4dff',
  ev: '#0aa5c2',
  isDark: false,
};

export const DARK_PALETTE: Palette = {
  bg: '#080c17',
  surface: '#111829',
  surface2: '#18213a',
  ink: '#edf1fb',
  muted: '#8f9bb8',
  line: '#222c47',
  night: '#121b33',
  night2: '#1c2847',
  odo: '#2a3863',
  onNight: '#f3f6ff',
  onNightMuted: '#9aa6c4',
  good: '#38d391',
  goodSoft: '#0f2e22',
  bad: '#ff6b81',
  badSoft: '#3a1720',
  warn: '#f6b55a',
  petrol: '#ff7a45',
  diesel: '#5b8cff',
  cng: '#2fd08e',
  lpg: '#a77bff',
  ev: '#2cc8e2',
  isDark: true,
};

export function hexWithAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function mixHex(hex1: string, hex2: string, weight1: number): string {
  const c1 = hex1.replace('#', '');
  const c2 = hex2.replace('#', '');
  const r1 = parseInt(c1.slice(0, 2), 16);
  const g1 = parseInt(c1.slice(2, 4), 16);
  const b1 = parseInt(c1.slice(4, 6), 16);
  const r2 = parseInt(c2.slice(0, 2), 16);
  const g2 = parseInt(c2.slice(2, 4), 16);
  const b2 = parseInt(c2.slice(4, 6), 16);
  const w2 = 1 - weight1;
  const r = Math.round(r1 * weight1 + r2 * w2);
  const g = Math.round(g1 * weight1 + g2 * w2);
  const b = Math.round(b1 * weight1 + b2 * w2);
  return `rgb(${r},${g},${b})`;
}

export const FONTS = {
  display: 'BricolageGrotesque_700Bold',
  displayExtra: 'BricolageGrotesque_800ExtraBold',
  displayMedium: 'BricolageGrotesque_500Medium',
  body: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemi: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
  bodyExtra: 'PlusJakartaSans_800ExtraBold',
  mono: 'JetBrainsMono_500Medium',
  monoSemi: 'JetBrainsMono_600SemiBold',
  monoBold: 'JetBrainsMono_700Bold',
};
