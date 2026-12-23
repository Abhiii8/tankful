import { DerivedFill, FillUp, ReportType, Stats } from '../types';
import { MON, MONL, pad, pd, ymd } from './format';

export function derive(fills: FillUp[]): Map<string, DerivedFill> {
  const D = new Map<string, DerivedFill>();
  const byV: Record<string, FillUp[]> = {};
  fills.forEach((f) => {
    (byV[f.vehicleId] = byV[f.vehicleId] || []).push(f);
  });
  for (const v in byV) {
    const arr = byV[v].slice().sort((a, b) => a.odo - b.odo || a.date.localeCompare(b.date));
    let prev: FillUp | null = null;
    for (const f of arr) {
      const d: DerivedFill = {
        delta: null,
        dist: null,
        used: null,
        mileage: null,
        prevOdo: prev ? prev.odo : null,
      };
      if (prev && f.odo > prev.odo) d.delta = f.odo - prev.odo;
      if (prev && f.odo > prev.odo && !f.missed && prev.qty > 0) {
        d.dist = f.odo - prev.odo;
        d.used = prev.qty;
        d.mileage = d.dist / d.used;
      }
      D.set(f.id, d);
      prev = f;
    }
  }
  return D;
}

export function stats(list: FillUp[], D: Map<string, DerivedFill>, mixed: boolean): Stats {
  let spend = 0;
  let qty = 0;
  let km = 0;
  let dist = 0;
  let used = 0;
  let cs = 0;
  let ck = 0;
  let best: number | null = null;
  let worst: number | null = null;

  for (const f of list) {
    spend += f.amount;
    qty += f.qty;
    const d = D.get(f.id);
    if (!d) continue;
    if (d.delta) {
      km += d.delta;
      if (!f.missed) {
        cs += f.amount;
        ck += d.delta;
      }
    }
    if (d.mileage) {
      dist += d.dist || 0;
      used += d.used || 0;
      best = Math.max(best ?? 0, d.mileage);
      worst = Math.min(worst ?? Infinity, d.mileage);
    }
  }
  return {
    n: list.length,
    spend,
    qty: mixed ? null : qty,
    km,
    mileage: used && !mixed ? dist / used : null,
    costKm: ck ? cs / ck : null,
    avgPrice: qty && !mixed ? spend / qty : null,
    best: mixed ? null : best,
    worst: mixed ? null : worst,
  };
}

export function weekStart(d: Date): Date {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}

export function pkey(ds: string, t: ReportType): string {
  if (t === 'week') return ymd(weekStart(pd(ds)));
  if (t === 'month') return ds.slice(0, 7);
  if (t === 'year') return ds.slice(0, 4);
  return 'all';
}

export function plabel(k: string, t: ReportType, short = false): string {
  if (t === 'week') {
    const s = pd(k);
    const e = new Date(s);
    e.setDate(e.getDate() + 6);
    return short
      ? `${s.getDate()} ${MON[s.getMonth()]}`
      : `${s.getDate()} ${MON[s.getMonth()]} – ${e.getDate()} ${MON[e.getMonth()]} ${e.getFullYear()}`;
  }
  if (t === 'month') {
    const [y, m] = k.split('-');
    return short
      ? MON[Number(m) - 1] + (m === '01' ? ` '${y.slice(2)}` : '')
      : `${MONL[Number(m) - 1]} ${y}`;
  }
  return k;
}

export function pshift(k: string, t: ReportType, n: number): string {
  if (t === 'week') {
    const d = pd(k);
    d.setDate(d.getDate() + 7 * n);
    return ymd(d);
  }
  if (t === 'month') {
    const [y, m] = k.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1);
  }
  return String(+k + n);
}

export function niceMax(v: number): number {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export const niceScale = (v: number): number => niceMax(Math.max(v, 1e-9) / 4) * 4;
