import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, FUELS, hexWithAlpha, Palette } from '../constants/theme';
import { FuelKey } from '../types';

interface OnboardScreenProps {
  g1: string;
  g2: string;
  palette: Palette;
  onSaveVehicle: (name: string, fuel: FuelKey) => void;
  onLoadSample: () => void;
}

export function OnboardScreen({
  g1,
  g2,
  palette,
  onSaveVehicle,
  onLoadSample,
}: OnboardScreenProps) {
  const [name, setName] = useState('');
  const [fuel, setFuel] = useState<FuelKey>('petrol');
  const [err, setErr] = useState(false);

  const handleStart = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setErr(true);
      return;
    }
    onSaveVehicle(trimmed, fuel);
  };

  return (
    <View style={[styles.card, { backgroundColor: palette.surface }]}>
      <View style={[styles.hero, { backgroundColor: palette.night }]}>
        <View style={[styles.glow, { backgroundColor: hexWithAlpha(g2, 0.25) }]} />
        <Text style={[styles.eyebrow, { color: palette.onNightMuted }]}>WELCOME TO TANKFUL</Text>
        <Text style={[styles.h1, { color: palette.onNight }]}>
          Know exactly what your car costs to run.
        </Text>
        <Text style={[styles.sub, { color: palette.onNightMuted }]}>
          Log each fill-up in a few seconds. Tankful works out your real mileage, cost per km and
          weekly, monthly and yearly spending.
        </Text>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: palette.muted }]}>VEHICLE NAME</Text>
        <View
          style={[
            styles.inp,
            {
              backgroundColor: palette.surface2,
              borderColor: err ? palette.bad : 'transparent',
            },
          ]}
        >
          <TextInput
            value={name}
            onChangeText={(t) => {
              setName(t);
              if (err) setErr(false);
            }}
            placeholder="e.g. Swift VXi, Creta, Activa"
            placeholderTextColor={palette.muted}
            maxLength={40}
            style={[styles.input, { color: palette.ink }]}
          />
        </View>
      </View>

      <View style={styles.field}>
        <Text style={[styles.label, { color: palette.muted }]}>FUEL TYPE</Text>
        <View style={styles.fuelGrid}>
          {(Object.entries(FUELS) as [FuelKey, (typeof FUELS)[FuelKey]][]).map(([k, f]) => {
            const isOn = fuel === k;
            const fc = palette[f.colorKey];
            return (
              <Pressable
                key={k}
                onPress={() => setFuel(k)}
                style={[
                  styles.fuelBtn,
                  {
                    borderColor: isOn ? fc : palette.line,
                    backgroundColor: isOn ? hexWithAlpha(fc, 0.1) : palette.surface,
                  },
                ]}
              >
                <View
                  style={[
                    styles.fuelDot,
                    { backgroundColor: fc, borderColor: hexWithAlpha(fc, 0.22) },
                  ]}
                />
                <Text style={[styles.fuelLabel, { color: palette.ink }]}>{f.label}</Text>
                <Text style={[styles.fuelEff, { color: palette.muted }]}>{f.eff}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable onPress={handleStart}>
        <LinearGradient
          colors={[g1, g2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.primaryBtn}
        >
          <Text style={styles.primaryBtnText}>Start tracking</Text>
        </LinearGradient>
      </Pressable>

      <Pressable onPress={onLoadSample} style={styles.sampleLink}>
        <Text style={[styles.sampleLinkText, { color: g1 }]}>
          Or explore with sample data first
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    padding: 18,
    gap: 16,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  },
  hero: {
    margin: -18,
    marginBottom: 0,
    padding: 22,
    paddingTop: 26,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    overflow: 'hidden',
  },
  glow: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    right: -100,
    top: -120,
  },
  eyebrow: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
    letterSpacing: 1,
  },
  h1: {
    fontFamily: FONTS.displayExtra,
    fontSize: 28,
    lineHeight: 31,
    marginTop: 6,
    letterSpacing: -0.6,
  },
  sub: {
    fontFamily: FONTS.body,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 8,
  },
  field: {
    gap: 6,
  },
  label: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  inp: {
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  input: {
    fontFamily: FONTS.body,
    fontSize: 16,
    paddingVertical: 12,
  },
  fuelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fuelBtn: {
    width: '31%',
    flexGrow: 1,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 4,
  },
  fuelDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
  },
  fuelLabel: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 14,
  },
  fuelEff: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  primaryBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 15,
  },
  sampleLink: {
    alignSelf: 'center',
    paddingVertical: 4,
  },
  sampleLinkText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 13.5,
  },
});
