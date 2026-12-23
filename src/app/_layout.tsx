import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NativeTabs } from 'expo-router/native-tabs';
import { TankfulProvider, useTankful } from '../context/TankfulContext';

function TabsNavigator() {
  const { g1, palette } = useTankful();

  return (
    <NativeTabs tintColor={g1} iconColor={palette.muted}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Icon sf="list.bullet" md="history" />
        <NativeTabs.Trigger.Label>History</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="reports">
        <NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" />
        <NativeTabs.Trigger.Label>Reports</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="garage">
        <NativeTabs.Trigger.Icon sf="car.fill" md="directions_car" />
        <NativeTabs.Trigger.Label>Garage</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <TankfulProvider>
        <TabsNavigator />
      </TankfulProvider>
    </SafeAreaProvider>
  );
}
