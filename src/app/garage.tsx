import React from 'react';
import { ScreenShell } from '../components/ScreenShell';
import { useTankful } from '../context/TankfulContext';
import { GarageScreen } from '../screens/GarageScreen';

export default function GarageRoute() {
  const {
    vehicles,
    fills,
    derived,
    syncMode,
    g1,
    g2,
    palette,
    handleOpenAddVehicle,
    handleOpenEditVehicle,
    handleExportCsv,
    handleImportCsv,
    handleLoadSample,
    handleClearSample,
  } = useTankful();

  return (
    <ScreenShell>
      <GarageScreen
        vehicles={vehicles}
        fills={fills}
        derived={derived}
        isSynced={syncMode === 'synced'}
        g1={g1}
        g2={g2}
        palette={palette}
        onAddVehicle={handleOpenAddVehicle}
        onEditVehicle={handleOpenEditVehicle}
        onExportCsv={handleExportCsv}
        onImportCsv={handleImportCsv}
        onLoadSample={handleLoadSample}
        onClearSample={handleClearSample}
      />
    </ScreenShell>
  );
}
