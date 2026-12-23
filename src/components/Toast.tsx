import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, Palette } from '../constants/theme';
import { ToastAction, ToastExtra } from '../types';
import { CheckIcon } from './Icons';

interface ToastProps {
  message: string;
  action?: ToastAction | null;
  extra?: ToastExtra | null;
  g1: string;
  g2: string;
  palette: Palette;
  bottomOffset: number;
  onPressAction: () => void;
}

export function Toast({
  message,
  action,
  extra,
  g1,
  g2,
  palette,
  bottomOffset,
  onPressAction,
}: ToastProps) {
  return (
    <View style={[styles.wrap, { bottom: bottomOffset }]} pointerEvents="box-none">
      <View style={[styles.toast, { backgroundColor: palette.night }]}>
        {extra ? (
          <LinearGradient
            colors={[g1, g2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconBox}
          >
            <CheckIcon size={17} color="#fff" />
          </LinearGradient>
        ) : null}

        <View style={styles.textCol}>
          <Text style={[styles.msg, { color: palette.onNight }]}>{message}</Text>
          {extra?.sub ? (
            <Text style={[styles.sub, { color: palette.onNightMuted }]}>{extra.sub}</Text>
          ) : null}
        </View>

        {extra?.pill ? (
          <View style={styles.pill}>
            <Text style={[styles.pillText, { color: palette.onNight }]}>{extra.pill}</Text>
          </View>
        ) : null}

        {action ? (
          <Pressable onPress={onPressAction} style={styles.btn}>
            <Text style={[styles.btnText, { color: palette.onNight }]}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
    alignItems: 'center',
    zIndex: 60,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 18,
    paddingVertical: 12,
    paddingLeft: 14,
    paddingRight: 12,
    maxWidth: '100%',
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 14,
  },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flexShrink: 1,
    gap: 2,
  },
  msg: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
  },
  sub: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  pill: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillText: {
    fontFamily: FONTS.monoBold,
    fontSize: 12.5,
  },
  btn: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  btnText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
  },
});
