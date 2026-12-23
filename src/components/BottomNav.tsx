import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, hexWithAlpha, Palette } from '../constants/theme';
import { TabKey } from '../types';
import { GarageIcon, HistoryIcon, HomeIcon, PlusIcon, ReportsIcon } from './Icons';

interface BottomNavProps {
  activeTab: TabKey;
  showFab: boolean;
  g1: string;
  g2: string;
  palette: Palette;
  bottomInset: number;
  onSelectTab: (tab: TabKey) => void;
  onPressFab: () => void;
}

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'home', label: 'Home' },
  { key: 'history', label: 'History' },
  { key: 'reports', label: 'Reports' },
  { key: 'garage', label: 'Garage' },
];

export function BottomNav({
  activeTab,
  showFab,
  g1,
  g2,
  palette,
  bottomInset,
  onSelectTab,
  onPressFab,
}: BottomNavProps) {
  const barHeight = 52 + bottomInset;

  const renderIcon = (key: TabKey, color: string) => {
    switch (key) {
      case 'home':
        return <HomeIcon size={22} color={color} />;
      case 'history':
        return <HistoryIcon size={22} color={color} />;
      case 'reports':
        return <ReportsIcon size={22} color={color} />;
      case 'garage':
        return <GarageIcon size={22} color={color} />;
    }
  };

  return (
    <>
      {showFab && (
        <Pressable
          onPress={onPressFab}
          style={({ pressed }) => [
            styles.fabWrap,
            {
              bottom: barHeight + 14,
              shadowColor: g1,
              transform: [{ scale: pressed ? 0.93 : 1 }],
            },
          ]}
        >
          <LinearGradient
            colors={[g1, g2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <PlusIcon size={22} color="#fff" />
            <Text style={styles.fabLabel}>Fill-up</Text>
          </LinearGradient>
        </Pressable>
      )}

      <View
        style={[
          styles.bar,
          {
            height: barHeight,
            paddingBottom: bottomInset,
            borderTopColor: palette.line,
            backgroundColor:
              Platform.OS === 'ios' ? 'transparent' : hexWithAlpha(palette.surface, 0.96),
          },
        ]}
      >
        {Platform.OS === 'ios' && (
          <BlurView
            intensity={85}
            tint={palette.isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        )}
        <View style={styles.row}>
          {TABS.map((t) => {
            const isOn = activeTab === t.key;
            const color = isOn ? g1 : palette.muted;
            return (
              <Pressable key={t.key} style={styles.tab} onPress={() => onSelectTab(t.key)}>
                {renderIcon(t.key, color)}
                <Text
                  style={[
                    styles.label,
                    {
                      color,
                      fontFamily: isOn ? FONTS.bodyBold : FONTS.bodyMedium,
                    },
                  ]}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    zIndex: 25,
  },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 4,
  },
  label: {
    fontSize: 10.5,
  },
  fabWrap: {
    position: 'absolute',
    right: 16,
    zIndex: 26,
    borderRadius: 999,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
  },
  fab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 999,
  },
  fabLabel: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 14.5,
  },
});
