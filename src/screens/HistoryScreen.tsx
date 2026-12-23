import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FillRow } from '../components/FillRow';
import { PumpIcon, SearchIcon } from '../components/Icons';
import { FONTS, Palette } from '../constants/theme';
import { DerivedFill, FillUp, Vehicle } from '../types';
import { plabel, stats } from '../utils/calculations';
import { fmt, inr, ok } from '../utils/format';

interface HistoryScreenProps {
  fills: FillUp[];
  vehicles: Vehicle[];
  isAll: boolean;
  mixed: boolean;
  unit: string;
  derived: Map<string, DerivedFill>;
  g1: string;
  g2: string;
  palette: Palette;
  onAddFill: () => void;
  onEditFill: (id: string) => void;
  onLoadSample: () => void;
}

export function HistoryScreen({
  fills,
  vehicles,
  isAll,
  mixed,
  unit,
  derived,
  g1,
  g2,
  palette,
  onAddFill,
  onEditFill,
  onLoadSample,
}: HistoryScreenProps) {
  const [query, setQuery] = useState('');

  if (!fills.length) {
    return (
      <View style={[styles.card, styles.empty, { backgroundColor: palette.surface }]}>
        <LinearGradient
          colors={[g1, g2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.emptyIcon}
        >
          <PumpIcon size={34} color="#fff" />
        </LinearGradient>
        <Text style={[styles.emptyTitle, { color: palette.ink }]}>Log your first fill-up</Text>
        <Text style={[styles.emptySub, { color: palette.muted }]}>
          Just enter the odometer reading and how much fuel you got. From your second fill-up
          you'll see your real mileage.
        </Text>
        <View style={styles.emptyBtns}>
          <Pressable onPress={onAddFill}>
            <LinearGradient
              colors={[g1, g2]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.btnPrimary}
            >
              <Text style={styles.btnPrimaryText}>Add fill-up</Text>
            </LinearGradient>
          </Pressable>
          <Pressable
            onPress={onLoadSample}
            style={[styles.btnSecondary, { backgroundColor: palette.surface2 }]}
          >
            <Text style={[styles.btnSecondaryText, { color: palette.ink }]}>Try sample data</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const avg = stats(fills, derived, mixed).mileage;
  const q = query.trim().toLowerCase();
  const vehById = (id: string) => vehicles.find((v) => v.id === id) || null;

  const filtered = fills
    .filter(
      (f) =>
        !q ||
        [f.station, f.note, f.date, vehById(f.vehicleId)?.name || '']
          .join(' ')
          .toLowerCase()
          .includes(q)
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.odo - a.odo);

  const groups: Array<{ k: string; items: FillUp[] }> = [];
  filtered.forEach((f) => {
    const k = f.date.slice(0, 7);
    if (!groups.length || groups[groups.length - 1].k !== k) {
      groups.push({ k, items: [] });
    }
    groups[groups.length - 1].items.push(f);
  });

  return (
    <View style={styles.col}>
      <View style={[styles.searchBox, { backgroundColor: palette.surface }]}>
        <SearchIcon size={18} color={palette.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search station, note or date"
          placeholderTextColor={palette.muted}
          style={[styles.searchInput, { color: palette.ink }]}
          clearButtonMode="while-editing"
        />
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface, paddingTop: 6 }]}>
        {groups.length ? (
          groups.map((g) => {
            const st = stats(g.items, derived, mixed);
            return (
              <View key={g.k}>
                <View style={styles.monthHeader}>
                  <Text style={[styles.monthTitle, { color: palette.ink }]}>
                    {plabel(g.k, 'month')}
                  </Text>
                  <Text style={[styles.monthSub, { color: palette.muted }]}>
                    {g.items.length} fill{g.items.length > 1 ? 's' : ''} · {inr(st.spend)}
                    {ok(st.qty) ? ` · ${fmt(st.qty, 1)} ${unit}` : ''}
                  </Text>
                </View>
                <View>
                  {g.items.map((f, idx) => (
                    <FillRow
                      key={f.id}
                      fill={f}
                      derived={derived.get(f.id)}
                      vehicle={vehById(f.vehicleId)}
                      avgMileage={avg}
                      showVehicle={isAll}
                      accent={g1}
                      palette={palette}
                      isFirst={idx === 0}
                      onPress={() => onEditFill(f.id)}
                    />
                  ))}
                </View>
              </View>
            );
          })
        ) : (
          <Text style={[styles.noMatch, { color: palette.muted }]}>
            No fill-ups match “{query.trim()}”.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    gap: 16,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 16,
    paddingHorizontal: 14,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 15,
    paddingVertical: 13,
  },
  card: {
    borderRadius: 22,
    padding: 18,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingTop: 16,
    paddingBottom: 6,
    gap: 8,
  },
  monthTitle: {
    fontFamily: FONTS.display,
    fontSize: 17,
  },
  monthSub: {
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  noMatch: {
    fontFamily: FONTS.body,
    textAlign: 'center',
    paddingVertical: 24,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 34,
    paddingHorizontal: 20,
    gap: 12,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    fontFamily: FONTS.displayExtra,
    fontSize: 24,
  },
  emptySub: {
    fontFamily: FONTS.body,
    fontSize: 14.5,
    textAlign: 'center',
    lineHeight: 21,
  },
  emptyBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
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
  btnSecondary: {
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 18,
  },
  btnSecondaryText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 14,
  },
});
