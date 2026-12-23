import React from 'react';
import { useRouter } from 'expo-router';
import { ScreenShell } from '../components/ScreenShell';
import { useTankful } from '../context/TankfulContext';
import { HomeScreen } from '../screens/HomeScreen';
import { OnboardScreen } from '../screens/OnboardScreen';

export default function HomeRoute() {
  const router = useRouter();
  const {
    vehicles,
    fills,
    resolvedActive,
    scopeData,
    derived,
    g1,
    g2,
    palette,
    handleOnboardSave,
    handleLoadSample,
    handleOpenNewFill,
    handleOpenEditFill,
    setReportType,
    setRepKey,
  } = useTankful();

  const animKey = `home|${resolvedActive}|${fills.length > 0}`;

  return (
    <ScreenShell>
      {!vehicles.length ? (
        <OnboardScreen
          g1={g1}
          g2={g2}
          palette={palette}
          onSaveVehicle={handleOnboardSave}
          onLoadSample={handleLoadSample}
        />
      ) : (
        <HomeScreen
          fills={scopeData.fills}
          allFills={fills}
          vehicles={vehicles}
          activeVehicle={scopeData.vehicle}
          isAll={scopeData.isAll}
          mixed={scopeData.mixed}
          unit={scopeData.unit}
          eff={scopeData.eff}
          derived={derived}
          g1={g1}
          g2={g2}
          palette={palette}
          animKey={animKey}
          onAddFill={handleOpenNewFill}
          onEditFill={handleOpenEditFill}
          onLoadSample={handleLoadSample}
          onGotoHistory={() => router.push('/history')}
          onGotoReportsMonth={(mk) => {
            setReportType('month');
            setRepKey(mk || null);
            router.push('/reports');
          }}
        />
      )}
    </ScreenShell>
  );
}
