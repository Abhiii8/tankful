export type FuelKey = 'petrol' | 'diesel' | 'cng' | 'lpg' | 'ev';

export type TabKey = 'home' | 'history' | 'reports' | 'garage';

export type ReportType = 'week' | 'month' | 'year' | 'all';

export interface FuelMeta {
  label: string;
  unit: string;
  eff: string;
  priceHint: string;
  colorKey: FuelKey;
}

export interface Vehicle {
  id: string;
  name: string;
  fuel: FuelKey;
  tank?: number | null;
  sample?: boolean;
}

export interface FillUp {
  kind: 'fill';
  id: string;
  vehicleId: string;
  date: string; // YYYY-MM-DD
  odo: number;
  price: number;
  qty: number;
  amount: number;
  full: boolean;
  missed: boolean;
  remainRange?: number | null;
  station: string;
  note: string;
  sample?: boolean;
}

export interface DerivedFill {
  delta: number | null;
  dist: number | null;
  used: number | null;
  mileage: number | null;
  prevOdo: number | null;
}

export interface Stats {
  n: number;
  spend: number;
  qty: number | null;
  km: number;
  mileage: number | null;
  costKm: number | null;
  avgPrice: number | null;
  best: number | null;
  worst: number | null;
}

export interface ToastAction {
  label: string;
  fn: () => void;
}

export interface ToastExtra {
  sub?: string;
  pill?: string;
}
