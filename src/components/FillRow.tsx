import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { FONTS, hexWithAlpha, Palette } from '../constants/theme';
import { DerivedFill, FillUp, Vehicle } from '../types';
import { fmt, fuelOf, inr, MON, ok, pad, pd } from '../utils/format';

interface FillRowProps {
  fill: FillUp;
  derived?: DerivedFill;
  vehicle?: Vehicle | null;
  avgMileage: number | null;
  showVehicle: boolean;
  accent: string;
  palette: Palette;
  isFirst: boolean;
  onPress: () => void;
}

export function FillRow({
  fill,
  derived,
  vehicle,
  avgMileage,
  showVehicle,
  accent,
  palette,
  isFirst,
  onPress,
}: FillRowProps) {
  const fu = fuelOf(vehicle);
  const dt = pd(fill.date);
  const fuelColor = palette[fu.colorKey];

  let badgeLabel = derived?.prevOdo == null ? 'First entry' : fill.missed ? 'Gap' : '—';
  let badgeBg = palette.surface2;
  let badgeFg = palette.muted;

  if (derived && ok(derived.mileage)) {
    badgeLabel = `${fmt(derived.mileage, 1)} ${fu.eff}`;
    if (!ok(avgMileage)) {
      badgeBg = hexWithAlpha(accent, 0.12);
      badgeFg = accent;
    } else if (derived.mileage >= avgMileage * 1.0) {
      badgeBg = palette.goodSoft;
      badgeFg = palette.good;
    } else if (derived.mileage < avgMileage * 0.93) {
      badgeBg = palette.badSoft;
      badgeFg = palette.bad;
    } else {
      badgeBg = hexWithAlpha(accent, 0.12);
      badgeFg = accent;
    }
  }

  const title = fill.station || `${fu.label} fill-up`;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !isFirst && { borderTopWidth: 1, borderTopColor: palette.line },
        pressed && { backgroundColor: palette.surface2, borderRadius: 14 },
      ]}
    >
      <View style={[styles.dateBox, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.dateDay, { color: palette.ink }]}>{pad(dt.getDate())}</Text>
        <Text style={[styles.dateMon, { color: palette.muted }]}>{MON[dt.getMonth()].toUpperCase()}</Text>
      </View>

      <View style={styles.mid}>
        <View style={styles.titleRow}>
          {showVehicle && (
            <View style={[styles.vehPill, { backgroundColor: fuelColor }]}>
              <Text style={styles.vehPillText} numberOfLines={1}>
                {vehicle ? vehicle.name : '?'}
              </Text>
            </View>
          )}
          <Text style={[styles.title, { color: palette.ink }]} numberOfLines={1}>
            {title}
          </Text>
        </View>
        <Text style={[styles.sub, { color: palette.muted }]} numberOfLines={1}>
          {fmt(fill.qty, 2)} {fu.unit} × ₹{fmt(fill.price, 2)} · {fmt(fill.odo)} km
          {derived?.delta ? ` · +${fmt(derived.delta)} km` : ''}
          {fill.remainRange != null ? ` · ${fmt(fill.remainRange)} km left` : ''}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.amt, { color: palette.ink }]}>{inr(fill.amount)}</Text>
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: badgeFg }]}>{badgeLabel}</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 4,
  },
  dateBox: {
    width: 48,
    borderRadius: 14,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateDay: {
    fontFamily: FONTS.displayExtra,
    fontSize: 18,
    lineHeight: 20,
  },
  dateMon: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.8,
    marginTop: 1,
  },
  mid: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  vehPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
    maxWidth: 110,
  },
  vehPillText: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontFamily: FONTS.bodyBold,
    fontSize: 15,
    flexShrink: 1,
  },
  sub: {
    fontFamily: FONTS.mono,
    fontSize: 12,
    marginTop: 2,
    letterSpacing: -0.3,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amt: {
    fontFamily: FONTS.monoBold,
    fontSize: 15,
    letterSpacing: -0.4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: FONTS.monoBold,
    fontSize: 11,
  },
});
