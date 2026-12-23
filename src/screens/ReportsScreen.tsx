import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ComboChart, LineChart } from '../components/Charts';
import { DeltaPill } from '../components/DeltaPill';
import { FillRow } from '../components/FillRow';
import { PumpIcon } from '../components/Icons';
import { FONTS, hexWithAlpha, Palette } from '../constants/theme';
import { DerivedFill, FillUp, ReportType, Stats, Vehicle } from '../types';
import { pkey, plabel, pshift, stats } from '../utils/calculations';
import { fmt, inr, MON, ok, pd, today } from '../utils/format';

interface ReportsScreenProps {
  fills: FillUp[];
  vehicles: Vehicle[];
  isAll: boolean;
  mixed: boolean;
  unit: string;
  eff: string;
  derived: Map<string, DerivedFill>;
  repType: ReportType;
  repKey: string | null;
  g1: string;
  g2: string;
  palette: Palette;
  onChangeRepType: (t: ReportType) => void;
  onChangeRepKey: (k: string) => void;
  onAddFill: () => void;
  onEditFill: (id: string) => void;
  onLoadSample: () => void;
}

const SEG_ITEMS: Array<[ReportType, string]> = [
  ['week', 'Weekly'],
  ['month', 'Monthly'],
  ['year', 'Yearly'],
  ['all', 'All time'],
];

export function ReportsScreen({
  fills,
  vehicles,
  isAll,
  mixed,
  unit,
  eff,
  derived,
  repType,
  repKey,
  g1,
  g2,
  palette,
  onChangeRepType,
  onChangeRepKey,
  onAddFill,
  onEditFill,
  onLoadSample,
}: ReportsScreenProps) {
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

  const vehById = (id: string) => vehicles.find((v) => v.id === id) || null;

  const renderStatGrid = (st: Stats, prev?: Stats) => (
    <View style={styles.statGrid}>
      <View style={[styles.statCard, { backgroundColor: palette.night }]}>
        <Text style={[styles.statLbl, { color: palette.onNightMuted }]}>FUEL SPEND</Text>
        <Text style={[styles.statVal, { color: palette.onNight }]} numberOfLines={1}>
          {inr(st.spend)}
        </Text>
        {prev ? <DeltaPill cur={st.spend} prev={prev.spend} palette={palette} /> : null}
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>DISTANCE</Text>
        <Text style={[styles.statVal, { color: palette.ink }]} numberOfLines={1}>
          {fmt(st.km)}
          <Text style={[styles.statUnit, { color: palette.muted }]}> km</Text>
        </Text>
        {prev ? <DeltaPill cur={st.km} prev={prev.km} goodUp palette={palette} /> : null}
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>AVG MILEAGE</Text>
        <Text style={[styles.statVal, { color: palette.ink }]} numberOfLines={1}>
          {fmt(st.mileage, 1)}
          {eff ? <Text style={[styles.statUnit, { color: palette.muted }]}> {eff}</Text> : null}
        </Text>
        {prev ? <DeltaPill cur={st.mileage} prev={prev.mileage} goodUp palette={palette} /> : null}
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>COST PER KM</Text>
        <Text style={[styles.statVal, { color: palette.ink }]} numberOfLines={1}>
          {inr(st.costKm, 2)}
        </Text>
        {prev ? <DeltaPill cur={st.costKm} prev={prev.costKm} palette={palette} /> : null}
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>FUEL BOUGHT</Text>
        <Text style={[styles.statVal, { color: palette.ink }]} numberOfLines={1}>
          {fmt(st.qty, 1)}
          {unit ? <Text style={[styles.statUnit, { color: palette.muted }]}> {unit}</Text> : null}
        </Text>
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>AVG PRICE</Text>
        <Text style={[styles.statVal, { color: palette.ink }]} numberOfLines={1}>
          {inr(st.avgPrice, 2)}
          {unit ? <Text style={[styles.statUnit, { color: palette.muted }]}>/{unit}</Text> : null}
        </Text>
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>FILL-UPS</Text>
        <Text style={[styles.statVal, { color: palette.ink }]}>{st.n}</Text>
      </View>

      <View style={[styles.statCard, { backgroundColor: palette.surface2 }]}>
        <Text style={[styles.statLbl, { color: palette.muted }]}>AVG PER FILL</Text>
        <Text style={[styles.statVal, { color: palette.ink }]} numberOfLines={1}>
          {st.n ? inr(st.spend / st.n) : '—'}
        </Text>
      </View>
    </View>
  );

  const renderTable = (
    keys: string[],
    tt: ReportType,
    selKey: string | null,
    onPick: (k: string) => void
  ) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={{ minWidth: 560 }}>
        <View style={[styles.trHead, { borderBottomColor: palette.line }]}>
          <Text style={[styles.th, styles.thFirst, { color: palette.muted }]}>
            {tt === 'week' ? 'WEEK' : tt === 'month' ? 'MONTH' : 'YEAR'}
          </Text>
          <Text style={[styles.th, { color: palette.muted, width: 46 }]}>FILLS</Text>
          <Text style={[styles.th, { color: palette.muted, width: 66 }]}>FUEL</Text>
          <Text style={[styles.th, { color: palette.muted, width: 82 }]}>SPEND</Text>
          <Text style={[styles.th, { color: palette.muted, width: 68 }]}>KM</Text>
          <Text style={[styles.th, { color: palette.muted, width: 72 }]}>MILEAGE</Text>
          <Text style={[styles.th, { color: palette.muted, width: 68 }]}>₹/KM</Text>
          <Text style={[styles.th, { color: palette.muted, width: 78 }]}>AVG PRICE</Text>
        </View>
        {keys.map((k) => {
          const st = stats(
            fills.filter((f) => pkey(f.date, tt) === k),
            derived,
            mixed
          );
          const isSel = k === selKey;
          return (
            <Pressable
              key={k}
              onPress={() => onPick(k)}
              style={[
                styles.tr,
                {
                  borderBottomColor: palette.line,
                  backgroundColor: isSel ? hexWithAlpha(g1, 0.12) : 'transparent',
                },
              ]}
            >
              <Text style={[styles.td, styles.tdFirst, { color: palette.ink }]}>
                {plabel(k, tt)}
              </Text>
              <Text style={[styles.td, { color: palette.ink, width: 46 }]}>{st.n}</Text>
              <Text style={[styles.td, { color: palette.ink, width: 66 }]}>{fmt(st.qty, 1)}</Text>
              <Text style={[styles.td, { color: palette.ink, width: 82 }]}>{inr(st.spend)}</Text>
              <Text style={[styles.td, { color: palette.ink, width: 68 }]}>{fmt(st.km)}</Text>
              <Text style={[styles.td, { color: palette.ink, width: 72 }]}>{fmt(st.mileage, 1)}</Text>
              <Text style={[styles.td, { color: palette.ink, width: 68 }]}>{inr(st.costKm, 2)}</Text>
              <Text style={[styles.td, { color: palette.ink, width: 78 }]}>{inr(st.avgPrice, 2)}</Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );

  const Segmented = (
    <View style={[styles.seg, { backgroundColor: palette.surface }]}>
      {SEG_ITEMS.map(([k, l]) => {
        const isOn = repType === k;
        return (
          <Pressable
            key={k}
            onPress={() => onChangeRepType(k)}
            style={[
              styles.segBtn,
              isOn && { backgroundColor: palette.night },
            ]}
          >
            <Text style={[styles.segText, { color: isOn ? palette.onNight : palette.muted }]}>
              {l}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );

  if (repType === 'all') {
    const st = stats(fills, derived, mixed);
    const dates = fills.map((f) => f.date).sort();
    const first = dates[0];
    const last = dates[dates.length - 1];
    let k = pkey(first, 'month');
    const end = pkey(last > today() ? last : today(), 'month');
    const months: string[] = [];
    while (k <= end && months.length < 120) {
      months.push(k);
      k = pshift(k, 'month', 1);
    }
    const shown = months.slice(-24);
    const items = shown.map((mk) => {
      const s2 = stats(
        fills.filter((f) => pkey(f.date, 'month') === mk),
        derived,
        mixed
      );
      return {
        key: mk,
        label: plabel(mk, 'month', true),
        title: plabel(mk, 'month'),
        spend: s2.spend,
        mileage: s2.mileage,
      };
    });
    const years = [...new Set(fills.map((f) => pkey(f.date, 'year')))].sort().reverse();
    const priceItems = mixed
      ? []
      : months
          .map((mk) => {
            const s2 = stats(
              fills.filter((f) => pkey(f.date, 'month') === mk),
              derived,
              false
            );
            return ok(s2.avgPrice) ? { label: plabel(mk, 'month', true), v: s2.avgPrice } : null;
          })
          .filter((x): x is { label: string; v: number } => Boolean(x));

    const daysSpan = Math.max(1, (pd(last).getTime() - pd(first).getTime()) / 864e5);

    return (
      <View style={styles.col}>
        {Segmented}
        <View style={[styles.card, { backgroundColor: palette.surface }]}>
          <Text style={[styles.eyebrow, { color: palette.muted }]}>
            SINCE {pd(first).getDate()} {MON[pd(first).getMonth()].toUpperCase()} {first.slice(0, 4)}
          </Text>
          <Text style={[styles.h2, { color: palette.ink, marginTop: 4 }]}>All-time summary</Text>
          {renderStatGrid(st)}
          <Text style={[styles.hint, { color: palette.muted, marginTop: 12 }]}>
            That's about <Text style={{ fontFamily: FONTS.bodyBold, color: palette.ink }}>{inr((st.spend / daysSpan) * 30.4)}</Text> a month on fuel
            {ok(st.km) && st.km ? (
              <>
                {' '}and <Text style={{ fontFamily: FONTS.bodyBold, color: palette.ink }}>{fmt((st.km / daysSpan) * 30.4)} km</Text> a month of driving
              </>
            ) : null}
            .
          </Text>
        </View>

        <View style={[styles.card, { backgroundColor: palette.surface }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: palette.ink }]}>Monthly spend & mileage</Text>
            {shown.length < months.length ? (
              <Text style={[styles.hint, { color: palette.muted }]}>last 24 months</Text>
            ) : null}
          </View>
          <ComboChart
            items={items}
            eff={mixed ? null : eff}
            solidAll
            g1={g1}
            g2={g2}
            palette={palette}
            onSelect={(mk) => {
              onChangeRepType('month');
              onChangeRepKey(mk);
            }}
          />
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <LinearGradient colors={[g2, g1]} style={styles.legendBar} />
              <Text style={[styles.legendText, { color: palette.muted }]}>Spend</Text>
            </View>
            {!mixed && eff ? (
              <View style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: palette.ink }]} />
                <Text style={[styles.legendText, { color: palette.muted }]}>Mileage ({eff})</Text>
              </View>
            ) : null}
          </View>
        </View>

        {priceItems.length > 1 && (
          <View style={[styles.card, { backgroundColor: palette.surface }]}>
            <View style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: palette.ink }]}>
                Price you paid per {unit}
              </Text>
              <Text style={[styles.hintMono, { color: palette.muted }]}>
                {inr(priceItems[0].v, 2)} → {inr(priceItems[priceItems.length - 1].v, 2)}
              </Text>
            </View>
            <LineChart items={priceItems} g1={g1} palette={palette} />
          </View>
        )}

        <View style={[styles.card, { backgroundColor: palette.surface }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.cardTitle, { color: palette.ink }]}>Year by year</Text>
          </View>
          {renderTable(years, 'year', null, (yk) => {
            onChangeRepType('year');
            onChangeRepKey(yk);
          })}
        </View>

        {(() => {
          const stationMap: Record<string, FillUp[]> = {};
          fills.forEach((f) => {
            const stName = f.station?.trim();
            if (!stName) return;
            (stationMap[stName] = stationMap[stName] || []).push(f);
          });
          const stationRows = Object.entries(stationMap)
            .map(([name, list]) => ({ name, st: stats(list, derived, mixed) }))
            .sort((a, b) => b.st.spend - a.st.spend)
            .slice(0, 8);
          if (!stationRows.length) return null;
          return (
            <View style={[styles.card, { backgroundColor: palette.surface }]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: palette.ink }]}>By fuel station</Text>
                <Text style={[styles.hint, { color: palette.muted }]}>top {stationRows.length}</Text>
              </View>
              {stationRows.map(({ name, st: ss }, idx) => (
                <View
                  key={name}
                  style={[
                    styles.tr,
                    {
                      borderBottomColor: palette.line,
                      borderBottomWidth: idx === stationRows.length - 1 ? 0 : 1,
                      paddingHorizontal: 0,
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    },
                  ]}
                >
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.tdFirst, { color: palette.ink, width: undefined }]} numberOfLines={1}>
                      {name}
                    </Text>
                    <Text style={[styles.hint, { color: palette.muted }]}>
                      {ss.n} fill{ss.n > 1 ? 's' : ''}
                      {ok(ss.avgPrice) && unit ? ` · ₹${fmt(ss.avgPrice, 2)}/${unit}` : ''}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.td, { color: palette.ink, fontFamily: FONTS.monoBold }]}>
                      {inr(ss.spend)}
                    </Text>
                    {ok(ss.mileage) && eff ? (
                      <Text style={[styles.hintMono, { color: g1 }]}>
                        {fmt(ss.mileage, 1)} {eff}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ))}
            </View>
          );
        })()}
      </View>
    );
  }

  // week / month / year
  const curKey = pkey(today(), repType);
  const keysWithData = [...new Set(fills.map((f) => pkey(f.date, repType)))].sort();
  let key = repKey;
  const isValidKey =
    key &&
    pkey(
      repType === 'week' ? key : repType === 'month' ? `${key}-01` : `${key}-01-01`,
      repType
    ) === key;
  if (!isValidKey) {
    key =
      keysWithData.includes(curKey) || !keysWithData.length
        ? curKey
        : keysWithData[keysWithData.length - 1];
  }
  const prevKey = pshift(key!, repType, -1);
  const st = stats(
    fills.filter((f) => pkey(f.date, repType) === key),
    derived,
    mixed
  );
  const pst = stats(
    fills.filter((f) => pkey(f.date, repType) === prevKey),
    derived,
    mixed
  );

  const firstKey = keysWithData[0];
  const canPrev = Boolean(firstKey && key! > firstKey);
  const canNext = key! < curKey;
  const N =
    repType === 'week'
      ? 12
      : repType === 'month'
        ? 12
        : Math.max(1, Math.min(10, Number(curKey) - Number(firstKey) + 1));

  const chartKeys: string[] = [];
  for (let i = N - 1; i >= 0; i--) chartKeys.push(pshift(curKey, repType, -i));
  const items = chartKeys.map((ck) => {
    const s2 = stats(
      fills.filter((f) => pkey(f.date, repType) === ck),
      derived,
      mixed
    );
    return {
      key: ck,
      label: plabel(ck, repType, true),
      title: plabel(ck, repType),
      spend: s2.spend,
      mileage: s2.mileage,
    };
  });

  const fillsIn = fills
    .filter((f) => pkey(f.date, repType) === key)
    .sort((a, b) => b.date.localeCompare(a.date) || b.odo - a.odo);
  const avgAll = stats(fills, derived, mixed).mileage;
  const prevName = { week: 'last week', month: 'last month', year: 'last year' }[repType];

  return (
    <View style={styles.col}>
      {Segmented}

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.stepper}>
          <Pressable
            disabled={!canPrev}
            onPress={() => onChangeRepKey(pshift(key!, repType, -1))}
            style={[
              styles.stepBtn,
              { backgroundColor: palette.surface2, opacity: canPrev ? 1 : 0.3 },
            ]}
          >
            <Text style={[styles.stepArrow, { color: palette.ink }]}>‹</Text>
          </Pressable>

          <View style={styles.stepMid}>
            <Text style={[styles.eyebrow, { color: palette.muted }]}>
              {(key === curKey
                ? `This ${repType}`
                : repType === 'week'
                  ? 'Week of'
                  : repType === 'month'
                    ? 'Month'
                    : 'Year'
              ).toUpperCase()}
            </Text>
            <Text style={[styles.stepTitle, { color: palette.ink }]}>{plabel(key!, repType)}</Text>
          </View>

          <Pressable
            disabled={!canNext}
            onPress={() => onChangeRepKey(pshift(key!, repType, 1))}
            style={[
              styles.stepBtn,
              { backgroundColor: palette.surface2, opacity: canNext ? 1 : 0.3 },
            ]}
          >
            <Text style={[styles.stepArrow, { color: palette.ink }]}>›</Text>
          </Pressable>
        </View>

        {renderStatGrid(st, pst)}
        <Text style={[styles.hint, { color: palette.muted, marginTop: 10 }]}>
          Changes compare with {key === curKey ? prevName : `the ${repType} before`} (
          {plabel(prevKey, repType)}). Green means better for your wallet or mileage.
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: palette.ink }]}>
            {repType === 'year' ? 'Every year' : `Last ${N} ${repType}s`}
          </Text>
          <Text style={[styles.hint, { color: palette.muted }]}>tap a bar</Text>
        </View>
        <ComboChart
          items={items}
          eff={mixed ? null : eff}
          sel={key!}
          maxLabels={repType === 'week' ? 6 : 12}
          g1={g1}
          g2={g2}
          palette={palette}
          onSelect={(ck) => onChangeRepKey(ck)}
        />
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <LinearGradient colors={[g2, g1]} style={styles.legendBar} />
            <Text style={[styles.legendText, { color: palette.muted }]}>Spend</Text>
          </View>
          {!mixed && eff ? (
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: palette.ink }]} />
              <Text style={[styles.legendText, { color: palette.muted }]}>Mileage ({eff})</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: palette.ink }]}>
            Fill-ups in {plabel(key!, repType)}
          </Text>
        </View>
        {fillsIn.length ? (
          <View>
            {fillsIn.map((f, idx) => (
              <FillRow
                key={f.id}
                fill={f}
                derived={derived.get(f.id)}
                vehicle={vehById(f.vehicleId)}
                avgMileage={avgAll}
                showVehicle={isAll}
                accent={g1}
                palette={palette}
                isFirst={idx === 0}
                onPress={() => onEditFill(f.id)}
              />
            ))}
          </View>
        ) : (
          <Text style={[styles.hint, { color: palette.muted }]}>No fill-ups in this {repType}.</Text>
        )}
      </View>

      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: palette.ink }]}>All {repType}s</Text>
        </View>
        {renderTable(keysWithData.slice().reverse(), repType, key!, (ck) => onChangeRepKey(ck))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    gap: 16,
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 5,
    gap: 3,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
  },
  segText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13.5,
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
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: FONTS.display,
    fontSize: 17,
  },
  h2: {
    fontFamily: FONTS.displayExtra,
    fontSize: 22,
  },
  eyebrow: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
    letterSpacing: 1,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepArrow: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
  },
  stepMid: {
    alignItems: 'center',
    flex: 1,
  },
  stepTitle: {
    fontFamily: FONTS.displayExtra,
    fontSize: 20,
    textAlign: 'center',
  },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 16,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 3,
  },
  statLbl: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
    letterSpacing: 0.8,
  },
  statVal: {
    fontFamily: FONTS.monoBold,
    fontSize: 19,
    letterSpacing: -0.5,
  },
  statUnit: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11.5,
  },
  hint: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
  },
  hintMono: {
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  legend: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendBar: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12,
  },
  trHead: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  th: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
    letterSpacing: 0.7,
    textAlign: 'right',
  },
  thFirst: {
    width: 110,
    textAlign: 'left',
  },
  tr: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
  },
  td: {
    fontFamily: FONTS.mono,
    fontSize: 13,
    textAlign: 'right',
  },
  tdFirst: {
    width: 110,
    fontFamily: FONTS.bodyBold,
    textAlign: 'left',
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
