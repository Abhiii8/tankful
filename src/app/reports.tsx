import React from 'react';
import { ScreenShell } from '../components/ScreenShell';
import { useTankful } from '../context/TankfulContext';
import { OnboardScreen } from '../screens/OnboardScreen';
import { ReportsScreen } from '../screens/ReportsScreen';

export default function ReportsRoute() {
  const {
    vehicles,
    scopeData,
    derived,
    repType,
    repKey,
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
        <ReportsScreen
          fills={scopeData.fills}
          vehicles={vehicles}
          isAll={scopeData.isAll}
          mixed={scopeData.mixed}
          unit={scopeData.unit}
          eff={scopeData.eff}
          derived={derived}
          repType={repType}
          repKey={repKey}
          g1={g1}
          g2={g2}
          palette={palette}
          onChangeRepType={(t) => {
            setReportType(t);
            setRepKey(null);
          }}
          onChangeRepKey={(k) => setRepKey(k)}
          onAddFill={handleOpenNewFill}
          onEditFill={handleOpenEditFill}
          onLoadSample={handleLoadSample}
        />
      )}
    </ScreenShell>
  );
}
