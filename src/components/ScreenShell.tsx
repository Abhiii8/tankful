import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS } from '../constants/theme';
import { useTankful } from '../context/TankfulContext';
import { Header } from './Header';
import { PlusIcon } from './Icons';

export function ScreenShell({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const {
    palette,
    g1,
    g2,
    vehicles,
    resolvedActive,
    syncMode,
    handleSelectVehicle,
    handleOpenAddVehicle,
    handleOpenNewFill,
    handleSyncNow,
  } = useTankful();

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <Header
        vehicles={vehicles}
        active={resolvedActive}
        syncMode={syncMode}
        g1={g1}
        g2={g2}
        palette={palette}
        topInset={insets.top}
        onSelectVehicle={handleSelectVehicle}
        onAddVehicle={handleOpenAddVehicle}
        onPressSync={syncMode !== 'local' ? handleSyncNow : undefined}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 20) + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
      >
        {children}
      </ScrollView>

      {vehicles.length > 0 && (
        <Pressable
          onPress={handleOpenNewFill}
          style={({ pressed }) => [
            styles.fabWrap,
            {
              bottom: Math.max(insets.bottom, 16) + 58,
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
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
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
