import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, Palette } from '../constants/theme';

interface OdometerDisplayProps {
  value: number;
  g1: string;
  g2: string;
  palette: Palette;
}

export function OdometerDisplay({ value, g1, g2, palette }: OdometerDisplayProps) {
  const digits = String(Math.round(value)).padStart(6, '0').split('');
  return (
    <View style={styles.row}>
      {digits.map((ch, idx) => {
        const isLastDigit = idx === digits.length - 1;
        if (isLastDigit) {
          return (
            <LinearGradient
              key={idx}
              colors={[g1, g2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.digitBox}
            >
              <Text style={[styles.digitText, { color: '#fff' }]}>{ch}</Text>
            </LinearGradient>
          );
        }
        return (
          <View key={idx} style={[styles.digitBox, { backgroundColor: palette.odo }]}>
            <Text style={[styles.digitText, { color: palette.onNight }]}>{ch}</Text>
          </View>
        );
      })}
      <Text style={[styles.unit, { color: palette.muted }]}>km</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  digitBox: {
    width: 17,
    height: 26,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: {
    fontFamily: FONTS.monoBold,
    fontSize: 15,
    includeFontPadding: false,
  },
  unit: {
    fontFamily: FONTS.monoBold,
    fontSize: 12,
    marginLeft: 4,
  },
});
