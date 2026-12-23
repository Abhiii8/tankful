import AsyncStorage from '@react-native-async-storage/async-storage';
import { FillUp, ReportType, Vehicle } from '../types';

const KEYS = {
  DATA: 'tk.data',
  ACTIVE: 'tk.active',
  REPTYPE: 'tk.reptype',
};

export interface StoredData {
  vehicles: Vehicle[];
  fills: FillUp[];
}

export async function loadAllState(): Promise<{
  vehicles: Vehicle[];
  fills: FillUp[];
  active: string | null;
  repType: ReportType;
}> {
  try {
    const [rawData, rawActive, rawRepType] = await Promise.all([
      AsyncStorage.getItem(KEYS.DATA),
      AsyncStorage.getItem(KEYS.ACTIVE),
      AsyncStorage.getItem(KEYS.REPTYPE),
    ]);
    const parsed: StoredData = rawData ? JSON.parse(rawData) : { vehicles: [], fills: [] };
    const active = rawActive ? JSON.parse(rawActive) : null;
    const repType: ReportType =
      rawRepType && ['week', 'month', 'year', 'all'].includes(JSON.parse(rawRepType))
        ? JSON.parse(rawRepType)
        : 'month';
    return {
      vehicles: Array.isArray(parsed.vehicles) ? parsed.vehicles : [],
      fills: Array.isArray(parsed.fills) ? parsed.fills : [],
      active,
      repType,
    };
  } catch {
    return { vehicles: [], fills: [], active: null, repType: 'month' };
  }
}

export async function saveData(vehicles: Vehicle[], fills: FillUp[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.DATA, JSON.stringify({ vehicles, fills }));
  } catch {
    // ignore storage errors
  }
}

export async function saveActive(active: string | null): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.ACTIVE, JSON.stringify(active));
  } catch {
    // ignore
  }
}

export async function saveRepType(repType: ReportType): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.REPTYPE, JSON.stringify(repType));
  } catch {
    // ignore
  }
}
