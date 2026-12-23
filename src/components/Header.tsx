import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, hexWithAlpha, Palette, THEMES } from '../constants/theme';
import { Vehicle } from '../types';
import { fuelOf } from '../utils/format';
import { BrandLogo } from './Icons';

interface HeaderProps {
  vehicles: Vehicle[];
  active: string | null;
  syncMode?: 'local' | 'synced' | 'syncing' | 'error';
  g1: string;
  g2: string;
  palette: Palette;
  topInset: number;
  onSelectVehicle: (id: string) => void;
  onAddVehicle: () => void;
  onPressSync?: () => void;
}

export function Header({
  vehicles,
  active,
  syncMode = 'local',
  g1,
  g2,
  palette,
  topInset,
  onSelectVehicle,
  onAddVehicle,
  onPressSync,
}: HeaderProps) {
  const syncLabel =
    syncMode === 'synced'
      ? 'MySQL Synced'
      : syncMode === 'syncing'
        ? 'Syncing…'
        : syncMode === 'error'
          ? 'Sync offline'
          : 'This iPhone';
  const syncDotColor =
    syncMode === 'synced'
      ? palette.good
      : syncMode === 'syncing'
        ? palette.muted
        : syncMode === 'error'
          ? palette.bad
          : '#f2a33a';
  const syncDotBorder =
    syncMode === 'synced'
      ? palette.goodSoft
      : syncMode === 'error'
        ? palette.badSoft
        : 'rgba(242,163,58,0.28)';
  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: topInset + 8,
          backgroundColor: palette.bg,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.brand}>
          <BrandLogo size={32} g1={g1} g2={g2} />
          <Text style={[styles.brandText, { color: palette.ink }]}>Tankful</Text>
        </View>

        <Pressable
          onPress={onPressSync}
          style={[
            styles.syncPill,
            {
              backgroundColor: palette.surface,
              shadowColor: palette.isDark ? '#000' : '#0f1626',
            },
          ]}
        >
          <View
            style={[
              styles.syncDot,
              {
                backgroundColor: syncDotColor,
                borderColor: syncDotBorder,
              },
            ]}
          />
          <Text style={[styles.syncText, { color: palette.muted }]}>{syncLabel}</Text>
        </Pressable>
      </View>

      {vehicles.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {vehicles.length > 1 && (
            <Pressable onPress={() => onSelectVehicle('all')}>
              {active === 'all' ? (
                <LinearGradient
                  colors={[palette.night, palette.night2]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.chip, styles.chipActive]}
                >
                  <Text style={[styles.chipText, { color: '#fff' }]}>All vehicles</Text>
                </LinearGradient>
              ) : (
                <View style={[styles.chip, { backgroundColor: palette.surface }]}>
                  <Text style={[styles.chipText, { color: palette.muted }]}>All vehicles</Text>
                </View>
              )}
            </Pressable>
          )}

          {vehicles.map((v) => {
            const isOn = active === v.id;
            const fu = fuelOf(v);
            const [vg1, vg2] = THEMES[v.fuel] || THEMES.petrol;
            const dotColor = palette[fu.colorKey];

            if (isOn) {
              return (
                <Pressable key={v.id} onPress={() => onSelectVehicle(v.id)}>
                  <LinearGradient
                    colors={[vg1, vg2]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                      styles.chip,
                      styles.chipActive,
                      { shadowColor: vg1 },
                    ]}
                  >
                    <View style={[styles.dot, { backgroundColor: '#fff' }]} />
                    <Text style={[styles.chipText, { color: '#fff' }]}>{v.name}</Text>
                  </LinearGradient>
                </Pressable>
              );
            }

            return (
              <Pressable
                key={v.id}
                onPress={() => onSelectVehicle(v.id)}
                style={[styles.chip, { backgroundColor: palette.surface }]}
              >
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
                <Text style={[styles.chipText, { color: palette.muted }]}>{v.name}</Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={onAddVehicle}
            style={[
              styles.chip,
              styles.chipAdd,
              {
                borderColor: palette.line,
                backgroundColor: hexWithAlpha(palette.surface, 0.4),
              },
            ]}
          >
            <Text style={[styles.chipText, { color: palette.muted }]}>+ Vehicle</Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 10,
    zIndex: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandText: {
    fontFamily: FONTS.displayExtra,
    fontSize: 22,
    letterSpacing: -0.8,
  },
  syncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 999,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  syncDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
    borderWidth: 2,
  },
  syncText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  chipsRow: {
    gap: 8,
    paddingVertical: 2,
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },
  chipActive: {
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 4,
  },
  chipAdd: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    shadowOpacity: 0,
    elevation: 0,
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  chipText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13,
  },
});
