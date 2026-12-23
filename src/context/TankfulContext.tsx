import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import * as Sharing from 'expo-sharing';
import {
  useFonts,
  BricolageGrotesque_500Medium,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';

import { CsvSheet } from '../components/CsvSheet';
import { FillSheet } from '../components/FillSheet';
import { Toast } from '../components/Toast';
import { VehicleSheet } from '../components/VehicleSheet';
import { DARK_PALETTE, FUELS, LIGHT_PALETTE, Palette, THEMES } from '../constants/theme';
import {
  ApiConfig,
  fetchRemoteData,
  loadApiConfig,
  pushFill,
  pushSyncAll,
  pushVehicle,
  removeFill,
  removeVehicle,
  saveApiConfig,
} from '../storage/apiSync';
import { loadAllState, saveActive, saveData, saveRepType } from '../storage/tankfulStorage';
import { DerivedFill, FillUp, FuelKey, ReportType, ToastAction, ToastExtra, Vehicle } from '../types';
import { derive, stats } from '../utils/calculations';
import { fmt, fuelOf, newId, ok, today } from '../utils/format';
import { generateSampleData, parseImportCSV, toCSV } from '../utils/sampleAndCsv';

export type SyncMode = 'local' | 'synced' | 'syncing' | 'error';

interface ScopeData {
  isAll: boolean;
  vehicles: Vehicle[];
  mixed: boolean;
  unit: string;
  eff: string;
  fills: FillUp[];
  vehicle: Vehicle | null;
}

interface TankfulContextValue {
  palette: Palette;
  g1: string;
  g2: string;
  vehicles: Vehicle[];
  fills: FillUp[];
  resolvedActive: string | null;
  scopeData: ScopeData;
  derived: Map<string, DerivedFill>;
  repType: ReportType;
  repKey: string | null;
  syncMode: SyncMode;
  apiConfig: ApiConfig;
  handleSelectVehicle: (id: string) => void;
  handleOnboardSave: (name: string, fuel: FuelKey) => Promise<void>;
  handleLoadSample: () => Promise<void>;
  handleClearSample: () => Promise<void>;
  handleOpenNewFill: () => void;
  handleOpenEditFill: (id: string) => void;
  handleOpenAddVehicle: () => void;
  handleOpenEditVehicle: (id: string) => void;
  handleExportCsv: () => void;
  handleImportCsv: () => Promise<void>;
  handleConnectServer: (url: string, apiKey: string) => Promise<void>;
  handleDisconnectServer: () => Promise<void>;
  handleSyncNow: () => Promise<void>;
  setReportType: (t: ReportType) => void;
  setRepKey: (k: string | null) => void;
}

const TankfulContext = createContext<TankfulContextValue | null>(null);

export function useTankful(): TankfulContextValue {
  const ctx = useContext(TankfulContext);
  if (!ctx) throw new Error('useTankful must be used within TankfulProvider');
  return ctx;
}

export function TankfulProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const palette = scheme === 'dark' ? DARK_PALETTE : LIGHT_PALETTE;

  const [fontsLoaded] = useFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    JetBrainsMono_500Medium,
    JetBrainsMono_600SemiBold,
    JetBrainsMono_700Bold,
  });

  const [loading, setLoading] = useState(true);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [fills, setFills] = useState<FillUp[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [repType, setRepTypeState] = useState<ReportType>('month');
  const [repKey, setRepKey] = useState<string | null>(null);
  const [apiConfig, setApiConfig] = useState<ApiConfig>({ url: '', apiKey: '' });
  const [syncMode, setSyncMode] = useState<SyncMode>('local');

  const [fillSheetOpen, setFillSheetOpen] = useState(false);
  const [editingFill, setEditingFill] = useState<FillUp | null>(null);
  const [vehSheetOpen, setVehSheetOpen] = useState(false);
  const [editingVeh, setEditingVeh] = useState<Vehicle | null>(null);
  const [csvSheetOpen, setCsvSheetOpen] = useState(false);
  const [csvText, setCsvText] = useState('');

  const [toastState, setToastState] = useState<{
    msg: string;
    action?: ToastAction | null;
    extra?: ToastExtra | null;
  } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string, action?: ToastAction | null, extra?: ToastExtra | null) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastState({ msg, action: action || null, extra: extra || null });
    toastTimer.current = setTimeout(() => {
      setToastState(null);
    }, action || extra ? 5000 : 3200);
  };

  useEffect(() => {
    Promise.all([loadAllState(), loadApiConfig()]).then(async ([data, cfg]) => {
      setVehicles(data.vehicles);
      setFills(data.fills);
      setActive(data.active);
      setRepTypeState(data.repType);
      setApiConfig(cfg);
      setLoading(false);

      if (cfg.url.trim()) {
        setSyncMode('syncing');
        try {
          const remote = await fetchRemoteData(cfg);
          setVehicles(remote.vehicles);
          setFills(remote.fills);
          await saveData(remote.vehicles, remote.fills);
          setSyncMode('synced');
        } catch {
          setSyncMode('error');
        }
      }
    });
  }, []);

  const resolvedActive = useMemo(() => {
    if (!vehicles.length) return null;
    if (active === 'all') return 'all';
    if (active && vehicles.some((v) => v.id === active)) return active;
    return vehicles[0].id;
  }, [vehicles, active]);

  const scopeData = useMemo<ScopeData>(() => {
    const isAll = resolvedActive === 'all';
    const vs = isAll ? vehicles : vehicles.filter((v) => v.id === resolvedActive);
    const ids = new Set(vs.map((v) => v.id));
    const units = new Set(vs.map((v) => fuelOf(v).unit + '|' + fuelOf(v).eff));
    const mixed = units.size > 1;
    const f = vs[0] ? fuelOf(vs[0]) : FUELS.petrol;
    return {
      isAll,
      vehicles: vs,
      mixed,
      unit: mixed ? '' : f.unit,
      eff: mixed ? '' : f.eff,
      fills: fills.filter((x) => ids.has(x.vehicleId)),
      vehicle: isAll ? null : vs[0] || null,
    };
  }, [vehicles, fills, resolvedActive]);

  const derived = useMemo(() => derive(fills), [fills]);
  const themeKey = resolvedActive === 'all' ? 'all' : scopeData.vehicle?.fuel || 'petrol';
  const [g1, g2] = THEMES[themeKey] || THEMES.petrol;

  const persistLocal = async (
    nextVehicles: Vehicle[],
    nextFills: FillUp[],
    nextActive?: string | null
  ) => {
    setVehicles(nextVehicles);
    setFills(nextFills);
    if (nextActive !== undefined) {
      setActive(nextActive);
      await saveActive(nextActive);
    }
    await saveData(nextVehicles, nextFills);
  };

  const runRemote = async (fn: () => Promise<void>) => {
    if (!apiConfig.url.trim()) return;
    setSyncMode('syncing');
    try {
      await fn();
      setSyncMode('synced');
    } catch {
      setSyncMode('error');
      showToast('Saved locally. Could not reach MySQL server.');
    }
  };

  const handleSelectVehicle = (id: string) => {
    Haptics.selectionAsync().catch(() => {});
    setActive(id);
    setRepKey(null);
    saveActive(id);
  };

  const handleOnboardSave = async (name: string, fuel: FuelKey) => {
    const v: Vehicle = { id: newId('v'), name, fuel, tank: null };
    const nextVehicles = [...vehicles, v];
    await persistLocal(nextVehicles, fills, v.id);
    setEditingFill(null);
    setFillSheetOpen(true);
    runRemote(() => pushVehicle(apiConfig, v));
  };

  const handleLoadSample = async () => {
    const sample = generateSampleData();
    const nextVehicles = [...vehicles];
    sample.vehicles.forEach((sv) => {
      if (!nextVehicles.some((v) => v.id === sv.id)) nextVehicles.push(sv);
    });
    const sampleIds = new Set(sample.fills.map((f) => f.id));
    const nextFills = [...fills.filter((f) => !sampleIds.has(f.id)), ...sample.fills];
    await persistLocal(nextVehicles, nextFills, 'v_sample_swift');
    showToast('Sample data added. Remove it any time from Garage.');
    runRemote(() => pushSyncAll(apiConfig, nextVehicles, nextFills, false));
  };

  const handleClearSample = async () => {
    const sampleVehIds = new Set(vehicles.filter((v) => v.sample).map((v) => v.id));
    const nextVehicles = vehicles.filter((v) => !v.sample);
    const nextFills = fills.filter((f) => !f.sample && !sampleVehIds.has(f.vehicleId));
    const nextActive =
      resolvedActive && nextVehicles.some((v) => v.id === resolvedActive)
        ? resolvedActive
        : nextVehicles[0]?.id || null;
    await persistLocal(nextVehicles, nextFills, nextActive);
    showToast('Sample data removed');
    runRemote(() => pushSyncAll(apiConfig, nextVehicles, nextFills, true));
  };

  const handleOpenNewFill = () => {
    if (!vehicles.length) {
      setEditingVeh(null);
      setVehSheetOpen(true);
      return;
    }
    setEditingFill(null);
    setFillSheetOpen(true);
  };

  const handleOpenEditFill = (id: string) => {
    const found = fills.find((f) => f.id === id);
    if (!found) return;
    setEditingFill(found);
    setFillSheetOpen(true);
  };

  const handleOpenAddVehicle = () => {
    setEditingVeh(null);
    setVehSheetOpen(true);
  };

  const handleOpenEditVehicle = (id: string) => {
    const v = vehicles.find((x) => x.id === id) || null;
    setEditingVeh(v);
    setVehSheetOpen(true);
  };

  const handleSaveFill = async (saved: FillUp, wasEdit: boolean) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setFillSheetOpen(false);
    const exists = fills.some((f) => f.id === saved.id);
    const nextFills = exists
      ? fills.map((f) => (f.id === saved.id ? saved : f))
      : [...fills, saved];
    await persistLocal(vehicles, nextFills);

    if (wasEdit) {
      showToast('Changes saved');
    } else {
      const nextDerived = derive(nextFills);
      const d = nextDerived.get(saved.id);
      const fu = fuelOf(vehicles.find((v) => v.id === saved.vehicleId));
      if (d && ok(d.mileage)) {
        const avg = stats(
          nextFills.filter((x) => x.vehicleId === saved.vehicleId),
          nextDerived,
          false
        ).mileage;
        const diff = ok(avg) && avg ? ((d.mileage - avg) / avg) * 100 : 0;
        showToast('Fill-up saved', null, {
          pill: `${fmt(d.mileage, 1)} ${fu.eff}`,
          sub:
            Math.abs(diff) < 1
              ? 'Right on your average'
              : `${fmt(Math.abs(diff), 0)}% ${diff > 0 ? 'better' : 'lower'} than your average`,
        });
      } else {
        showToast('Fill-up saved', null, { sub: 'Mileage shows from your next fill-up' });
      }
    }

    runRemote(() => pushFill(apiConfig, saved));
  };

  const handleDeleteFill = async (target: FillUp) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setFillSheetOpen(false);
    const nextFills = fills.filter((f) => f.id !== target.id);
    await persistLocal(vehicles, nextFills);
    showToast('Fill-up deleted', {
      label: 'Undo',
      fn: async () => {
        const restored = [...nextFills, target];
        await persistLocal(vehicles, restored);
        runRemote(() => pushFill(apiConfig, target));
      },
    });
    runRemote(() => removeFill(apiConfig, target.id));
  };

  const handleSaveVehicle = async (data: { id?: string; name: string; fuel: FuelKey }) => {
    setVehSheetOpen(false);
    if (data.id) {
      const updated = vehicles.find((v) => v.id === data.id);
      const nextVeh: Vehicle = updated
        ? { ...updated, name: data.name, fuel: data.fuel }
        : { id: data.id, name: data.name, fuel: data.fuel, tank: null };
      const nextVehicles = vehicles.map((v) => (v.id === data.id ? nextVeh : v));
      await persistLocal(nextVehicles, fills);
      showToast('Vehicle saved');
      runRemote(() => pushVehicle(apiConfig, nextVeh));
    } else {
      const v: Vehicle = { id: newId('v'), name: data.name, fuel: data.fuel, tank: null };
      const nextVehicles = [...vehicles, v];
      await persistLocal(nextVehicles, fills, v.id);
      showToast(`${v.name} added`);
      runRemote(() => pushVehicle(apiConfig, v));
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    const v = vehicles.find((x) => x.id === id);
    setVehSheetOpen(false);
    const nextVehicles = vehicles.filter((x) => x.id !== id);
    const nextFills = fills.filter((f) => f.vehicleId !== id);
    const nextActive = resolvedActive === id ? nextVehicles[0]?.id || null : resolvedActive;
    await persistLocal(nextVehicles, nextFills, nextActive);
    if (v) showToast(`${v.name} deleted`);
    runRemote(() => removeVehicle(apiConfig, id));
  };

  const handleExportCsv = () => {
    const csv = toCSV(fills, vehicles);
    setCsvText(csv);
    setCsvSheetOpen(true);
  };

  const handleCopyCsv = async () => {
    await Clipboard.setStringAsync(csvText);
    setCsvSheetOpen(false);
    showToast('CSV copied');
  };

  const handleShareCsv = async () => {
    try {
      const dir = (FileSystem as unknown as { cacheDirectory?: string }).cacheDirectory;
      if (!dir) {
        await handleCopyCsv();
        return;
      }
      const path = `${dir}tankful-fuel-log-${today()}.csv`;
      await FileSystem.writeAsStringAsync(path, csvText);
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Export Tankful CSV' });
      } else {
        await handleCopyCsv();
      }
    } catch {
      showToast('Could not share file. Try Copy CSV instead.');
    }
  };

  const handleImportCsv = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['text/csv', 'text/comma-separated-values', 'public.comma-separated-values-text', '*/*'],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.length) return;
      const uri = res.assets[0].uri;
      const text = await FileSystem.readAsStringAsync(uri);
      const parsed = parseImportCSV(text, vehicles, fills);
      if (parsed.error) {
        showToast(parsed.error);
        return;
      }
      const nextVehicles = [...vehicles, ...parsed.newVehicles];
      const nextFills = [...fills, ...parsed.fills];
      await persistLocal(nextVehicles, nextFills, nextVehicles[0]?.id || null);
      showToast(
        `Imported ${parsed.fills.length} fill-ups${
          parsed.newVehicles.length
            ? ` and ${parsed.newVehicles.length} vehicle${parsed.newVehicles.length > 1 ? 's' : ''}`
            : ''
        }`
      );
      runRemote(() => pushSyncAll(apiConfig, nextVehicles, nextFills, false));
    } catch {
      showToast('Could not read that CSV file.');
    }
  };

  const handleConnectServer = async (url: string, apiKey: string) => {
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      showToast('Enter your cPanel api.php URL');
      return;
    }
    const cfg: ApiConfig = { url: cleanUrl, apiKey: apiKey.trim() };
    setSyncMode('syncing');
    try {
      const remote = await fetchRemoteData(cfg);
      await saveApiConfig(cfg);
      setApiConfig(cfg);

      if (!remote.vehicles.length && !remote.fills.length && (vehicles.length || fills.length)) {
        await pushSyncAll(cfg, vehicles, fills, false);
        setSyncMode('synced');
        showToast('Connected! Uploaded local data to MySQL.');
      } else {
        await persistLocal(remote.vehicles, remote.fills, remote.vehicles[0]?.id || null);
        setSyncMode('synced');
        showToast(`Connected! Synced ${remote.fills.length} fill-ups from MySQL.`);
      }
    } catch (err) {
      setSyncMode('error');
      const msg = err instanceof Error ? err.message : 'Connection failed';
      showToast(`Sync failed: ${msg}`);
    }
  };

  const handleDisconnectServer = async () => {
    const empty: ApiConfig = { url: '', apiKey: '' };
    await saveApiConfig(empty);
    setApiConfig(empty);
    setSyncMode('local');
    showToast('Disconnected from MySQL server');
  };

  const handleSyncNow = async () => {
    if (!apiConfig.url.trim()) return;
    setSyncMode('syncing');
    try {
      const remote = await fetchRemoteData(apiConfig);
      await persistLocal(remote.vehicles, remote.fills);
      setSyncMode('synced');
      showToast('Synced with MySQL');
    } catch {
      setSyncMode('error');
      showToast('Could not reach MySQL server');
    }
  };

  const setReportType = (t: ReportType) => {
    setRepTypeState(t);
    saveRepType(t);
  };

  if (loading || !fontsLoaded) {
    return (
      <View style={[styles.loadingWrap, { backgroundColor: palette.bg }]}>
        <StatusBar style={palette.isDark ? 'light' : 'dark'} />
        <ActivityIndicator size="large" color={g1} />
        <Text style={[styles.loadingText, { color: palette.muted }]}>Opening your fuel log…</Text>
      </View>
    );
  }

  return (
    <TankfulContext.Provider
      value={{
        palette,
        g1,
        g2,
        vehicles,
        fills,
        resolvedActive,
        scopeData,
        derived,
        repType,
        repKey,
        syncMode,
        apiConfig,
        handleSelectVehicle,
        handleOnboardSave,
        handleLoadSample,
        handleClearSample,
        handleOpenNewFill,
        handleOpenEditFill,
        handleOpenAddVehicle,
        handleOpenEditVehicle,
        handleExportCsv,
        handleImportCsv,
        handleConnectServer,
        handleDisconnectServer,
        handleSyncNow,
        setReportType,
        setRepKey,
      }}
    >
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      {children}

      {toastState ? (
        <Toast
          message={toastState.msg}
          action={toastState.action}
          extra={toastState.extra}
          g1={g1}
          g2={g2}
          palette={palette}
          bottomOffset={insets.bottom + 72}
          onPressAction={() => {
            const fn = toastState.action?.fn;
            setToastState(null);
            fn?.();
          }}
        />
      ) : null}

      <FillSheet
        visible={fillSheetOpen}
        editingFill={editingFill}
        vehicles={vehicles}
        fills={fills}
        initialVehicleId={
          resolvedActive && resolvedActive !== 'all' ? resolvedActive : vehicles[0]?.id || ''
        }
        palette={palette}
        bottomInset={insets.bottom}
        onClose={() => setFillSheetOpen(false)}
        onSave={handleSaveFill}
        onDelete={handleDeleteFill}
      />

      <VehicleSheet
        visible={vehSheetOpen}
        vehicle={editingVeh}
        fillCount={editingVeh ? fills.filter((f) => f.vehicleId === editingVeh.id).length : 0}
        g1={g1}
        g2={g2}
        palette={palette}
        bottomInset={insets.bottom}
        onClose={() => setVehSheetOpen(false)}
        onSave={handleSaveVehicle}
        onDelete={handleDeleteVehicle}
      />

      <CsvSheet
        visible={csvSheetOpen}
        csvText={csvText}
        g1={g1}
        g2={g2}
        palette={palette}
        bottomInset={insets.bottom}
        onClose={() => setCsvSheetOpen(false)}
        onCopy={handleCopyCsv}
        onShare={handleShareCsv}
      />
    </TankfulContext.Provider>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
  },
});
