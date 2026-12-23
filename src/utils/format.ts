import { FUELS } from '../constants/theme';
import { FuelMeta, Vehicle } from '../types';

export const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const MONL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const NF: Record<number, Intl.NumberFormat> = {};
const nf = (d: number) =>
  NF[d] || (NF[d] = new Intl.NumberFormat('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }));

export const ok = (v: unknown): v is number => typeof v === 'number' && isFinite(v);

export const fmt = (v: number | null | undefined, d = 0): string => (ok(v) ? nf(d).format(v) : '—');

export const inr = (v: number | null | undefined, d = 0): string => (ok(v) ? '₹' + nf(d).format(v) : '—');

export const inrShort = (v: number): string =>
  v >= 1e5
    ? '₹' + (v / 1e5).toFixed(v >= 1e6 ? 0 : 1).replace(/\.0$/, '') + 'L'
    : v >= 1000
      ? '₹' + (v / 1000).toFixed(v >= 1e4 ? 0 : 1).replace(/\.0$/, '') + 'k'
      : '₹' + Math.round(v);

export const newId = (p: string): string =>
  p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export const pad = (n: number): string => String(n).padStart(2, '0');

export const ymd = (d: Date): string => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

export const pd = (s: string): Date => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const today = (): string => ymd(new Date());

export const fuelOf = (v?: Vehicle | null): FuelMeta => (v && FUELS[v.fuel]) || FUELS.petrol;

export const pnum = (v: string | number | null | undefined): number | null => {
  if (v == null) return null;
  const n = parseFloat(String(v).replace(/,/g, ''));
  return isFinite(n) ? n : null;
};
