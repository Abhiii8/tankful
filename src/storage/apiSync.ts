import AsyncStorage from '@react-native-async-storage/async-storage';
import { FillUp, Vehicle } from '../types';

const API_CONFIG_KEY = 'tk.apiConfig';
export const DEFAULT_API_URL = 'https://tankful.arcenix.xyz/tankful/api.php';

export interface ApiConfig {
  url: string;
  apiKey: string;
}

export async function loadApiConfig(): Promise<ApiConfig> {
  try {
    const raw = await AsyncStorage.getItem(API_CONFIG_KEY);
    if (!raw) return { url: DEFAULT_API_URL, apiKey: '' };
    const parsed = JSON.parse(raw);
    return {
      url: typeof parsed.url === 'string' ? parsed.url : DEFAULT_API_URL,
      apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : '',
    };
  } catch {
    return { url: DEFAULT_API_URL, apiKey: '' };
  }
}

export async function saveApiConfig(config: ApiConfig): Promise<void> {
  try {
    await AsyncStorage.setItem(API_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
}

function buildUrl(baseUrl: string, action: string): string {
  const clean = baseUrl.trim().replace(/\/+$/, '');
  const sep = clean.includes('?') ? '&' : '?';
  return `${clean}${sep}action=${encodeURIComponent(action)}`;
}

async function apiRequest<T>(
  config: ApiConfig,
  action: string,
  method: 'GET' | 'POST',
  body?: unknown
): Promise<T> {
  if (!config.url.trim()) throw new Error('No server URL configured');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey.trim()) {
    headers['X-API-Key'] = config.apiKey.trim();
  }
  const res = await fetch(buildUrl(config.url, action), {
    method,
    headers,
    body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    throw new Error(data?.error || `HTTP ${res.status}`);
  }
  return data as T;
}

export async function fetchRemoteData(
  config: ApiConfig
): Promise<{ vehicles: Vehicle[]; fills: FillUp[] }> {
  const res = await apiRequest<{ ok: true; vehicles: Vehicle[]; fills: FillUp[] }>(
    config,
    'load',
    'GET'
  );
  return {
    vehicles: Array.isArray(res.vehicles) ? res.vehicles : [],
    fills: Array.isArray(res.fills) ? res.fills : [],
  };
}

export async function pushVehicle(config: ApiConfig, vehicle: Vehicle): Promise<void> {
  await apiRequest(config, 'save_vehicle', 'POST', vehicle);
}

export async function removeVehicle(config: ApiConfig, id: string): Promise<void> {
  await apiRequest(config, 'delete_vehicle', 'POST', { id });
}

export async function pushFill(config: ApiConfig, fill: FillUp): Promise<void> {
  await apiRequest(config, 'save_fill', 'POST', fill);
}

export async function removeFill(config: ApiConfig, id: string): Promise<void> {
  await apiRequest(config, 'delete_fill', 'POST', { id });
}

export async function pushSyncAll(
  config: ApiConfig,
  vehicles: Vehicle[],
  fills: FillUp[],
  replace = false
): Promise<void> {
  await apiRequest(config, 'sync_all', 'POST', { vehicles, fills, replace });
}
