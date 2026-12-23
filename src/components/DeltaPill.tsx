import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FONTS, Palette } from '../constants/theme';
import { fmt, ok } from '../utils/format';

interface DeltaPillProps {
  cur: number | null | undefined;
  prev: number | null | undefined;
  goodUp?: boolean;
  palette: Palette;
}

export function DeltaPill({ cur, prev, goodUp = false, palette }: DeltaPillProps) {
  if (!ok(cur) || !ok(prev) || prev === 0 || cur === 0) return null;
  const p = ((cur - prev) / prev) * 100;
  if (Math.abs(p) < 0.5) {
    return (
      <View style={[styles.pill, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.text, { color: palette.muted }]}>±0%</Text>
      </View>
    );
  }
  const isUp = p > 0;
  const isGood = goodUp ? isUp : !isUp;
  const bg = isGood ? palette.goodSoft : palette.badSoft;
  const fg = isGood ? palette.good : palette.bad;

  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: fg }]}>
        {isUp ? '▲' : '▼'} {fmt(Math.abs(p), 0)}%
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  text: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
});
