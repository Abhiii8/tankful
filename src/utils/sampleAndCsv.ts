import { FUELS } from '../constants/theme';
import { FillUp, FuelKey, Vehicle } from '../types';
import { derive } from './calculations';
import { fuelOf, newId, ok, pnum, ymd } from './format';

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

export function generateSampleData(): { vehicles: Vehicle[]; fills: FillUp[] } {
  const r = rng(42);
  const cars: Array<{
    v: Vehicle;
    odo: number;
    price: number;
    mil: number;
    spread: number;
    every: [number, number];
    km: [number, number];
    stations: string[];
  }> = [
    {
      v: { id: 'v_sample_swift', name: 'Swift (sample)', fuel: 'petrol', sample: true },
      odo: 31840,
      price: 102.9,
      mil: 16.6,
      spread: 1.6,
      every: [6, 11],
      km: [260, 430],
      stations: ['HP, Andheri East', 'Indian Oil, Powai', 'Shell, BKC'],
    },
    {
      v: { id: 'v_sample_wagonr', name: 'WagonR CNG (sample)', fuel: 'cng', sample: true },
      odo: 58210,
      price: 76.0,
      mil: 26.5,
      spread: 2.2,
      every: [3, 6],
      km: [170, 230],
      stations: ['MGL, Chandivali', 'MGL, Ghatkopar'],
    },
  ];

  const fills: FillUp[] = [];
  const end = new Date();
  end.setDate(end.getDate() - 1);

  cars.forEach((c) => {
    const d = new Date(end);
    d.setMonth(d.getMonth() - 7);
    let odo = c.odo;
    let price = c.price;
    const pts: Array<{ date: string; odo: number; price: number }> = [];
    while (d <= end) {
      odo += Math.round(c.km[0] + r() * (c.km[1] - c.km[0]));
      price = Math.round((price + (r() - 0.45) * 0.6) * 100) / 100;
      pts.push({ date: ymd(d), odo, price });
      d.setDate(d.getDate() + c.every[0] + Math.floor(r() * (c.every[1] - c.every[0] + 1)));
    }
    pts.forEach((pt, i) => {
      const nextKm = pts[i + 1] ? pts[i + 1].odo - pt.odo : Math.round((c.km[0] + c.km[1]) / 2);
      const mil = c.mil + (r() - 0.5) * 2 * c.spread;
      let qty = Math.round((nextKm / mil) * 100) / 100;
      let amount = Math.round(qty * pt.price);
      if (c.v.fuel === 'petrol' && r() < 0.3) {
        amount = Math.round(amount / 100) * 100;
        qty = Math.round((amount / pt.price) * 100) / 100;
      }
      fills.push({
        kind: 'fill',
        id: 'f_s_' + c.v.id.slice(10) + '_' + i,
        vehicleId: c.v.id,
        date: pt.date,
        odo: pt.odo,
        price: pt.price,
        qty,
        amount,
        full: true,
        missed: false,
        station: c.stations[Math.floor(r() * c.stations.length)],
        note: r() < 0.08 ? 'Highway trip' : '',
        sample: true,
      });
    });
  });

  return { vehicles: cars.map((c) => c.v), fills };
}

export function toCSV(fills: FillUp[], vehicles: Vehicle[]): string {
  const D = derive(fills);
  const vehById = (id: string) => vehicles.find((v) => v.id === id);
  const head = [
    'Date', 'Vehicle', 'Fuel', 'Odometer km', 'Remaining range km', 'Price per unit', 'Quantity',
    'Unit', 'Amount', 'Missed previous', 'Station', 'Note', 'Mileage', 'Mileage unit',
  ];
  const rows = fills
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date) || a.odo - b.odo)
    .map((f) => {
      const v = vehById(f.vehicleId);
      const fu = fuelOf(v);
      const d = D.get(f.id);
      return [
        f.date,
        v?.name || '',
        fu.label,
        f.odo,
        f.remainRange != null ? f.remainRange : '',
        f.price,
        f.qty,
        fu.unit,
        f.amount,
        f.missed ? 'yes' : 'no',
        f.station || '',
        f.note || '',
        d && ok(d.mileage) ? d.mileage.toFixed(2) : '',
        fu.eff,
      ];
    });
  return ([head] as Array<Array<string | number>>)
    .concat(rows)
    .map((r) =>
      r
        .map((c) => {
          const s = String(c ?? '');
          return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
        })
        .join(',')
    )
    .join('\n');
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          q = false;
        }
      } else {
        cell += c;
      }
    } else if (c === '"') {
      q = true;
    } else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += c;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((x) => x.trim()));
}

export function parseImportCSV(
  text: string,
  existingVehicles: Vehicle[],
  existingFills: FillUp[]
): { error?: string; newVehicles: Vehicle[]; fills: FillUp[] } {
  const rows = parseCSV(text);
  if (rows.length < 2) return { error: 'That file has no fill-ups in it.', newVehicles: [], fills: [] };
  const h = rows[0].map((x) => x.trim().toLowerCase());
  const ix = (n: string) => h.indexOf(n);
  if (ix('date') < 0 || ix('odometer km') < 0) {
    return {
      error: 'Use a CSV exported from Tankful (needs Date and Odometer km columns).',
      newVehicles: [],
      fills: [],
    };
  }
  const fuelKey = (lbl: string): FuelKey => {
    const found = (Object.entries(FUELS) as [FuelKey, (typeof FUELS)[FuelKey]][]).find(
      ([, f]) => f.label.toLowerCase() === String(lbl).toLowerCase()
    );
    return found ? found[0] : 'petrol';
  };

  const allVehicles = existingVehicles.slice();
  const newVehicles: Vehicle[] = [];
  const fills: FillUp[] = [];

  for (const r of rows.slice(1)) {
    const name = (r[ix('vehicle')] || 'My car').trim();
    let v = allVehicles.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (!v) {
      v = { id: newId('v'), name, fuel: fuelKey(r[ix('fuel')] || ''), tank: null };
      allVehicles.push(v);
      newVehicles.push(v);
    }
    const date = (r[ix('date')] || '').trim();
    const odo = pnum(r[ix('odometer km')]);
    let price = pnum(r[ix('price per unit')]);
    let qty = pnum(r[ix('quantity')]);
    let amount = pnum(r[ix('amount')]);
    const full = (r[ix('full tank')] || 'yes').trim().toLowerCase() !== 'no';
    const missed = (r[ix('missed previous')] || '').trim().toLowerCase() === 'yes';
    const remainRange = ix('remaining range km') >= 0 ? pnum(r[ix('remaining range km')]) : null;
    const station = (r[ix('station')] || '').trim();
    const note = (r[ix('note')] || '').trim();

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !ok(odo)) continue;
    if (!ok(amount) && ok(price) && ok(qty)) amount = Math.round(price * qty * 100) / 100;
    if (!ok(qty) && ok(price) && ok(amount)) qty = Math.round((amount / price) * 1000) / 1000;
    if (!ok(price) && ok(qty) && ok(amount)) price = Math.round((amount / qty) * 100) / 100;
    if (!ok(amount) || !ok(qty)) continue;
    if (existingFills.some((x) => x.vehicleId === v!.id && x.odo === odo && x.date === date)) continue;

    fills.push({
      kind: 'fill',
      id: newId('f'),
      vehicleId: v.id,
      date,
      odo,
      price: price ?? Math.round((amount / qty) * 100) / 100,
      qty,
      amount,
      full,
      missed,
      remainRange,
      station,
      note,
      sample: false,
    });
  }

  if (!fills.length) {
    return { error: 'No new fill-ups found in that file.', newVehicles: [], fills: [] };
  }
  return { newVehicles, fills };
}
