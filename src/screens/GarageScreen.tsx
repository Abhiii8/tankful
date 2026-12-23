import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, Palette } from '../constants/theme';
import { DerivedFill, FillUp, Vehicle } from '../types';
import { stats } from '../utils/calculations';
import { fmt, fuelOf, inr } from '../utils/format';

interface GarageScreenProps {
  vehicles: Vehicle[];
  fills: FillUp[];
  derived: Map<string, DerivedFill>;
  isSynced: boolean;
  g1: string;
  g2: string;
  palette: Palette;
  onAddVehicle: () => void;
  onEditVehicle: (id: string) => void;
  onExportCsv: () => void;
  onImportCsv: () => void;
  onLoadSample: () => void;
  onClearSample: () => void;
}

export function GarageScreen({
  vehicles,
  fills,
  derived,
  isSynced,
  g1,
  g2,
  palette,
  onAddVehicle,
  onEditVehicle,
  onExportCsv,
  onImportCsv,
  onLoadSample,
  onClearSample,
}: GarageScreenProps) {
  const hasSample = vehicles.some((v) => v.sample);

  return (
    <View style={styles.col}>
      <View style={styles.topHeader}>
        <Text style={[styles.h2, { color: palette.ink }]}>Your vehicles</Text>
        <Pressable onPress={onAddVehicle}>
          <LinearGradient
            colors={[g1, g2]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.smPrimary}
          >
            <Text style={styles.smPrimaryText}>+ Add vehicle</Text>
          </LinearGradient>
        </Pressable>
      </View>

      {vehicles.length ? (
        vehicles.map((v) => {
          const fu = fuelOf(v);
          const fl = fills.filter((f) => f.vehicleId === v.id);
          const st = stats(fl, derived, false);
          const fuelColor = palette[fu.colorKey];

          return (
            <View key={v.id} style={[styles.card, { backgroundColor: palette.surface }]}>
              <View style={styles.vehTop}>
                <View style={{ flex: 1 }}>
                  <View style={styles.vehNameRow}>
                    <Text style={[styles.vehName, { color: palette.ink }]}>{v.name}</Text>
                    <View style={[styles.fuelPill, { backgroundColor: fuelColor }]}>
                      <Text style={styles.fuelPillText}>{fu.label}</Text>
                    </View>
                  </View>
                  <Text style={[styles.hint, { color: palette.muted }]}>
                    mileage in {fu.eff}
                    {v.sample ? ' · sample data' : ''}
                  </Text>
                </View>

                <Pressable
                  onPress={() => onEditVehicle(v.id)}
                  style={[styles.smBtn, { backgroundColor: palette.surface2 }]}
                >
                  <Text style={[styles.smBtnText, { color: palette.ink }]}>Edit</Text>
                </Pressable>
              </View>

              <View style={styles.vehStats}>
                <View style={[styles.vehStatBox, { backgroundColor: palette.surface2 }]}>
                  <Text style={[styles.vehStatVal, { color: palette.ink }]} numberOfLines={1}>
                    {fmt(st.mileage, 1)}
                  </Text>
                  <Text style={[styles.vehStatLbl, { color: palette.muted }]}>{fu.eff}</Text>
                </View>
                <View style={[styles.vehStatBox, { backgroundColor: palette.surface2 }]}>
                  <Text style={[styles.vehStatVal, { color: palette.ink }]} numberOfLines={1}>
                    {inr(st.spend)}
                  </Text>
                  <Text style={[styles.vehStatLbl, { color: palette.muted }]}>total spend</Text>
                </View>
                <View style={[styles.vehStatBox, { backgroundColor: palette.surface2 }]}>
                  <Text style={[styles.vehStatVal, { color: palette.ink }]}>{st.n}</Text>
                  <Text style={[styles.vehStatLbl, { color: palette.muted }]}>fill-ups</Text>
                </View>
              </View>
            </View>
          );
        })
      ) : (
        <View style={[styles.card, styles.empty, { backgroundColor: palette.surface }]}>
          <Text style={[styles.emptyText, { color: palette.muted }]}>No vehicles yet.</Text>
          <Pressable onPress={onAddVehicle}>
            <LinearGradient
              colors={[g1, g2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btnPrimary}
            >
              <Text style={styles.btnPrimaryText}>Add your first vehicle</Text>
            </LinearGradient>
          </Pressable>
        </View>
      )}

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <Text style={[styles.cardTitle, { color: palette.ink, marginBottom: 14 }]}>Your data</Text>
        <View style={styles.dataList}>
          <View style={styles.dataItem}>
            <View style={styles.dataTextCol}>
              <Text style={[styles.dataTitle, { color: palette.ink }]}>
                {isSynced ? 'Synced with cloud' : 'Saved on this iPhone'}
              </Text>
              <Text style={[styles.dataSub, { color: palette.muted }]}>
                {isSynced
                  ? 'Your vehicles and fill-ups are backed up automatically.'
                  : 'Entries stay on this device. Export a CSV now and then as a backup.'}
              </Text>
            </View>
          </View>

          <View style={styles.dataItem}>
            <View style={styles.dataTextCol}>
              <Text style={[styles.dataTitle, { color: palette.ink }]}>Export CSV</Text>
              <Text style={[styles.dataSub, { color: palette.muted }]}>
                Every fill-up with its mileage, ready for Excel or Google Sheets.
              </Text>
            </View>
            <Pressable
              disabled={!fills.length}
              onPress={onExportCsv}
              style={[
                styles.smBtn,
                { backgroundColor: palette.surface2, opacity: fills.length ? 1 : 0.45 },
              ]}
            >
              <Text style={[styles.smBtnText, { color: palette.ink }]}>Export</Text>
            </Pressable>
          </View>

          <View style={styles.dataItem}>
            <View style={styles.dataTextCol}>
              <Text style={[styles.dataTitle, { color: palette.ink }]}>Import CSV</Text>
              <Text style={[styles.dataSub, { color: palette.muted }]}>
                Bring back a Tankful export. Matching vehicles are reused, new ones are created.
              </Text>
            </View>
            <Pressable
              onPress={onImportCsv}
              style={[styles.smBtn, { backgroundColor: palette.surface2 }]}
            >
              <Text style={[styles.smBtnText, { color: palette.ink }]}>Import</Text>
            </Pressable>
          </View>

          <View style={styles.dataItem}>
            <View style={styles.dataTextCol}>
              <Text style={[styles.dataTitle, { color: palette.ink }]}>Sample data</Text>
              <Text style={[styles.dataSub, { color: palette.muted }]}>
                {hasSample
                  ? 'Two example cars with six months of fill-ups. Remove them before you start for real.'
                  : 'Add two example cars to see what the reports look like.'}
              </Text>
            </View>
            {hasSample ? (
              <Pressable
                onPress={onClearSample}
                style={[styles.smBtn, { backgroundColor: palette.badSoft }]}
              >
                <Text style={[styles.smBtnText, { color: palette.bad }]}>Remove sample</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={onLoadSample}
                style={[styles.smBtn, { backgroundColor: palette.surface2 }]}
              >
                <Text style={[styles.smBtnText, { color: palette.ink }]}>Load sample</Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    gap: 16,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  h2: {
    fontFamily: FONTS.displayExtra,
    fontSize: 22,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    gap: 14,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  cardTitle: {
    fontFamily: FONTS.display,
    fontSize: 17,
  },
  vehTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  vehNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  vehName: {
    fontFamily: FONTS.displayExtra,
    fontSize: 20,
  },
  fuelPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 7,
  },
  fuelPillText: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  hint: {
    fontFamily: FONTS.body,
    fontSize: 12,
    marginTop: 2,
  },
  vehStats: {
    flexDirection: 'row',
    gap: 8,
  },
  vehStatBox: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 9,
    paddingHorizontal: 11,
  },
  vehStatVal: {
    fontFamily: FONTS.monoBold,
    fontSize: 15,
  },
  vehStatLbl: {
    fontFamily: FONTS.bodyBold,
    fontSize: 11,
    marginTop: 1,
  },
  smPrimary: {
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  smPrimaryText: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
  },
  smBtn: {
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  smBtnText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
  },
  dataList: {
    gap: 16,
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  dataTextCol: {
    flex: 1,
  },
  dataTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14.5,
  },
  dataSub: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 28,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: 15,
  },
  btnPrimary: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  btnPrimaryText: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 14,
  },
});
