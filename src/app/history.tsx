import React from 'react';
import { ScreenShell } from '../components/ScreenShell';
import { useTankful } from '../context/TankfulContext';
import { HistoryScreen } from '../screens/HistoryScreen';
import { OnboardScreen } from '../screens/OnboardScreen';

export default function HistoryRoute() {
  const {
    vehicles,
    scopeData,
    derived,
    g1,
    g2,
    palette,
    handleOnboardSave,
    handleLoadSample,
    handleOpenNewFill,
    handleOpenEditFill,
  } = useTankful();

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
        <HistoryScreen
          fills={scopeData.fills}
          vehicles={vehicles}
          isAll={scopeData.isAll}
          mixed={scopeData.mixed}
          unit={scopeData.unit}
          derived={derived}
          g1={g1}
          g2={g2}
          palette={palette}
          onAddFill={handleOpenNewFill}
          onEditFill={handleOpenEditFill}
          onLoadSample={handleLoadSample}
        />
      )}
    </ScreenShell>
  );
}
