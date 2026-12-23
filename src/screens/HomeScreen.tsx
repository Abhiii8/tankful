import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ComboChart } from '../components/Charts';
import { DeltaPill } from '../components/DeltaPill';
import { FillRow } from '../components/FillRow';
import { Gauge } from '../components/Gauge';
import { OdoIcon, PumpIcon, RouteIcon, TagIcon, WalletIcon } from '../components/Icons';
import { OdometerDisplay } from '../components/OdometerDisplay';
import { FONTS, hexWithAlpha, Palette } from '../constants/theme';
import { DerivedFill, FillUp, Vehicle } from '../types';
import { plabel, pshift, stats } from '../utils/calculations';
import { fmt, inr, MON, MONL, ok, pnum, today } from '../utils/format';

interface HomeScreenProps {
  fills: FillUp[];
  allFills: FillUp[];
  vehicles: Vehicle[];
  activeVehicle: Vehicle | null;
  isAll: boolean;
  mixed: boolean;
  unit: string;
  eff: string;
  derived: Map<string, DerivedFill>;
  g1: string;
  g2: string;
  palette: Palette;
  animKey: string;
  onAddFill: () => void;
  onEditFill: (id: string) => void;
  onLoadSample: () => void;
  onGotoHistory: () => void;
  onGotoReportsMonth: (monthKey?: string) => void;
}

export function HomeScreen({
  fills,
  allFills,
  vehicles,
  activeVehicle,
  isAll,
  mixed,
  unit,
  eff,
  derived,
  g1,
  g2,
  palette,
  animKey,
  onAddFill,
  onEditFill,
  onLoadSample,
  onGotoHistory,
  onGotoReportsMonth,
}: HomeScreenProps) {
  const allStats = stats(fills, derived, mixed);
  const byDate = fills.slice().sort((a, b) => b.date.localeCompare(a.date) || b.odo - a.odo);
  const lastM = byDate.find((f) => ok(derived.get(f.id)?.mileage));
  const lastMil = lastM ? derived.get(lastM.id)?.mileage ?? null : null;

  const now = today();
  const mk = now.slice(0, 7);
  const pmk = pshift(mk, 'month', -1);
  const tm = stats(
    fills.filter((f) => f.date.slice(0, 7) === mk),
    derived,
    mixed
  );
  const lm = stats(
    fills.filter((f) => f.date.slice(0, 7) === pmk),
    derived,
    mixed
  );
  const maxOdo = activeVehicle && fills.length ? Math.max(...fills.map((f) => f.odo)) : null;

  // Count-up animation for big mileage & month spend
  const countAnim = useRef(new Animated.Value(0)).current;
  const [dispMil, setDispMil] = useState(allStats.mileage || 0);
  const [dispSpend, setDispSpend] = useState(tm.spend || 0);
  const [tripKm, setTripKm] = useState('150');

  useEffect(() => {
    const targetMil = allStats.mileage || 0;
    const targetSpend = tm.spend || 0;
    countAnim.setValue(0);
    const id = countAnim.addListener(({ value }) => {
      setDispMil(targetMil * value);
      setDispSpend(targetSpend * value);
    });
    Animated.timing(countAnim, {
      toValue: 1,
      duration: 850,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
    return () => countAnim.removeListener(id);
  }, [animKey, allStats.mileage, tm.spend]);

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

  const nd = new Date();
  const hr = nd.getHours();
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][nd.getDay()];

  const items6m = Array.from({ length: 6 }, (_, idx) => {
    const k = pshift(mk, 'month', -(5 - idx));
    const st = stats(
      fills.filter((f) => f.date.slice(0, 7) === k),
      derived,
      mixed
    );
    return {
      key: k,
      label: plabel(k, 'month', true),
      title: plabel(k, 'month'),
      spend: st.spend,
      mileage: st.mileage,
    };
  });

  const vehById = (id: string) => vehicles.find((v) => v.id === id) || null;
  const iconSoft = hexWithAlpha(g1, 0.12);

  return (
    <View style={styles.col}>
      <View style={styles.greet}>
        <Text style={[styles.eyebrow, { color: palette.muted }]}>
          {dayName.toUpperCase()}, {nd.getDate()} {MON[nd.getMonth()].toUpperCase()}
        </Text>
        <Text style={[styles.greetH1, { color: palette.ink }]}>{greet}</Text>
      </View>

      {/* Hero instrument panel */}
      <View style={[styles.hero, { backgroundColor: palette.night }]}>
        <View style={[styles.glowTopRight, { backgroundColor: hexWithAlpha(g2, 0.25) }]} />
        <View style={[styles.glowBottomLeft, { backgroundColor: hexWithAlpha(g1, 0.22) }]} />

        <View style={styles.gaugeWrap}>
          <Gauge
            val={allStats.mileage}
            best={allStats.best}
            last={lastMil}
            g1={g1}
            g2={g2}
            palette={palette}
            animKey={animKey}
          />
          <View style={styles.heroRead}>
            <Text style={[styles.eyebrow, { color: palette.onNightMuted }]}>AVERAGE MILEAGE</Text>
            <View style={styles.bigRow}>
              <Text style={[styles.bigNum, { color: palette.onNight }]}>
                {mixed ? '—' : ok(allStats.mileage) ? fmt(dispMil, 1) : '—'}
              </Text>
              {eff ? <Text style={[styles.bigUnit, { color: palette.onNightMuted }]}>{eff}</Text> : null}
            </View>
          </View>
        </View>

        <View style={styles.heroSide}>
          {mixed ? (
            <Text style={[styles.heroMsg, { color: 'rgba(243,246,255,0.88)' }]}>
              Pick a single vehicle to see its mileage. Spending below covers all vehicles.
            </Text>
          ) : !ok(allStats.mileage) ? (
            <Text style={[styles.heroMsg, { color: 'rgba(243,246,255,0.88)' }]}>
              Mileage appears from your second fill-up, once there is a distance to measure.
            </Text>
          ) : ok(lastMil) ? (
            (() => {
              const diff = ((lastMil - allStats.mileage!) / allStats.mileage!) * 100;
              return (
                <Text style={[styles.heroMsg, { color: 'rgba(243,246,255,0.88)' }]}>
                  Your latest fill shows{' '}
                  <Text style={styles.heroBold}>
                    {fmt(lastMil, 1)} {eff}
                  </Text>
                  ,{' '}
                  {Math.abs(diff) < 1 ? (
                    'right on your average.'
                  ) : (
                    <>
                      <Text style={{ color: diff > 0 ? '#5ef0a6' : '#ff8fa0', fontFamily: FONTS.bodyExtra }}>
                        {fmt(Math.abs(diff), 0)}% {diff > 0 ? 'better' : 'worse'}
                      </Text>{' '}
                      than your average.
                    </>
                  )}
                </Text>
              );
            })()
          ) : null}

          <View style={styles.heroMeta}>
            <View style={styles.metaCell}>
              <Text style={[styles.metaVal, { color: palette.onNight }]}>{fmt(allStats.best, 1)}</Text>
              <Text style={[styles.metaLbl, { color: palette.onNightMuted }]}>BEST</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={[styles.metaVal, { color: palette.onNight }]}>{fmt(allStats.worst, 1)}</Text>
              <Text style={[styles.metaLbl, { color: palette.onNightMuted }]}>LOWEST</Text>
            </View>
            <View style={styles.metaCell}>
              <Text style={[styles.metaVal, { color: g2 }]}>{fmt(lastMil, 1)}</Text>
              <Text style={[styles.metaLbl, { color: palette.onNightMuted }]}>LATEST</Text>
            </View>
          </View>
        </View>
      </View>

      {/* 2x2 stat tiles */}
      <View style={styles.tilesGrid}>
        <View style={[styles.tile, { backgroundColor: palette.surface }]}>
          <View style={[styles.tileIcon, { backgroundColor: iconSoft }]}>
            <WalletIcon size={18} color={g1} />
          </View>
          <Text style={[styles.eyebrow, { color: palette.muted }]}>
            {MONL[Number(mk.slice(5)) - 1].toUpperCase()} SPEND
          </Text>
          <Text style={[styles.tileVal, { color: palette.ink }]} numberOfLines={1}>
            {tm.spend ? inr(dispSpend) : inr(tm.spend)}
          </Text>
          <View style={styles.tileSubRow}>
            <DeltaPill cur={tm.spend} prev={lm.spend} palette={palette} />
            <Text style={[styles.tileSub, { color: palette.muted }]}>
              {ok(lm.spend) && lm.spend ? `vs ${inr(lm.spend)}` : 'no data last month'}
            </Text>
          </View>
        </View>

        <View style={[styles.tile, { backgroundColor: palette.surface }]}>
          <View style={[styles.tileIcon, { backgroundColor: iconSoft }]}>
            <RouteIcon size={18} color={g1} />
          </View>
          <Text style={[styles.eyebrow, { color: palette.muted }]}>COST PER KM</Text>
          <Text style={[styles.tileVal, { color: palette.ink }]} numberOfLines={1}>
            {inr(allStats.costKm, 2)}
          </Text>
          <Text style={[styles.tileSub, { color: palette.muted }]}>
            {ok(allStats.km) && allStats.km ? `${fmt(allStats.km)} km logged` : 'needs 2+ entries'}
          </Text>
        </View>

        <View style={[styles.tile, { backgroundColor: palette.surface }]}>
          <View style={[styles.tileIcon, { backgroundColor: iconSoft }]}>
            <OdoIcon size={18} color={g1} />
          </View>
          <Text style={[styles.eyebrow, { color: palette.muted }]}>
            {activeVehicle ? 'ODOMETER' : 'DISTANCE LOGGED'}
          </Text>
          {activeVehicle && maxOdo != null ? (
            <View style={{ marginVertical: 2 }}>
              <OdometerDisplay value={maxOdo} g1={g1} g2={g2} palette={palette} />
            </View>
          ) : (
            <Text style={[styles.tileVal, { color: palette.ink }]} numberOfLines={1}>
              {fmt(allStats.km)}
              <Text style={[styles.tileUnit, { color: palette.muted }]}> km</Text>
            </Text>
          )}
          <Text style={[styles.tileSub, { color: palette.muted }]}>{fmt(allStats.n)} fill-ups</Text>
        </View>

        <View style={[styles.tile, { backgroundColor: palette.surface }]}>
          <View style={[styles.tileIcon, { backgroundColor: iconSoft }]}>
            <TagIcon size={18} color={g1} />
          </View>
          <Text style={[styles.eyebrow, { color: palette.muted }]}>AVG PRICE PAID</Text>
          <Text style={[styles.tileVal, { color: palette.ink }]} numberOfLines={1}>
            {mixed ? '—' : inr(allStats.avgPrice, 2)}
            {!mixed && unit ? (
              <Text style={[styles.tileUnit, { color: palette.muted }]}>/{unit}</Text>
            ) : null}
          </Text>
          <Text style={[styles.tileSub, { color: palette.muted }]}>
            {byDate[0] ? `Last ₹${fmt(byDate[0].price, 2)}` : ''}
          </Text>
        </View>
      </View>

      {/* Last 6 months chart */}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: palette.ink }]}>Last 6 months</Text>
          <Pressable onPress={() => onGotoReportsMonth()}>
            <Text style={[styles.link, { color: g1 }]}>Full reports →</Text>
          </Pressable>
        </View>
        <ComboChart
          items={items6m}
          eff={mixed ? null : eff}
          maxLabels={6}
          height={210}
          g1={g1}
          g2={g2}
          palette={palette}
          onSelect={(key) => onGotoReportsMonth(key)}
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

      {/* Recent fill-ups */}
      <View style={[styles.card, { backgroundColor: palette.surface }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: palette.ink }]}>Recent fill-ups</Text>
          <Pressable onPress={onGotoHistory}>
            <Text style={[styles.link, { color: g1 }]}>See all {fills.length} →</Text>
          </Pressable>
        </View>
        <View>
          {byDate.slice(0, 5).map((f, idx) => (
            <FillRow
              key={f.id}
              fill={f}
              derived={derived.get(f.id)}
              vehicle={vehById(f.vehicleId)}
              avgMileage={allStats.mileage}
              showVehicle={isAll}
              accent={g1}
              palette={palette}
              isFirst={idx === 0}
              onPress={() => onEditFill(f.id)}
            />
          ))}
        </View>
      </View>

      {/* Trip Cost Estimator */}
      {!mixed && ok(allStats.mileage) && allStats.mileage > 0 && byDate[0] ? (
        (() => {
          const dist = pnum(tripKm);
          const latestPrice = byDate[0].price || allStats.avgPrice || 0;
          const estFuel = dist && dist > 0 ? dist / allStats.mileage! : null;
          const estCost = estFuel && latestPrice ? estFuel * latestPrice : null;
          return (
            <View style={[styles.card, { backgroundColor: palette.surface }]}>
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: palette.ink }]}>Trip cost estimator</Text>
                <Text style={[styles.tileSub, { color: palette.muted }]}>
                  @ {fmt(allStats.mileage, 1)} {eff}
                </Text>
              </View>

              <View style={styles.tripRow}>
                <View style={[styles.tripInp, { backgroundColor: palette.surface2 }]}>
                  <TextInput
                    value={tripKm}
                    onChangeText={setTripKm}
                    placeholder="150"
                    placeholderTextColor={palette.muted}
                    keyboardType="numeric"
                    style={[styles.tripInput, { color: palette.ink }]}
                  />
                  <Text style={[styles.tileUnit, { color: palette.muted }]}>km</Text>
                </View>

                <View style={styles.tripPresets}>
                  {['100', '250', '500'].map((d) => {
                    const isOn = tripKm === d;
                    return (
                      <Pressable
                        key={d}
                        onPress={() => {
                          Haptics.selectionAsync().catch(() => {});
                          setTripKm(d);
                        }}
                        style={[
                          styles.tripChip,
                          {
                            backgroundColor: isOn ? hexWithAlpha(g1, 0.14) : palette.surface2,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tripChipText,
                            { color: isOn ? g1 : palette.muted },
                          ]}
                        >
                          {d} km
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <View style={[styles.tripResult, { backgroundColor: palette.night }]}>
                <View style={styles.metaCell}>
                  <Text style={[styles.metaLbl, { color: palette.onNightMuted }]}>EST. FUEL</Text>
                  <Text style={[styles.metaVal, { color: palette.onNight }]}>
                    {estFuel ? `${fmt(estFuel, 1)} ${unit}` : '—'}
                  </Text>
                </View>
                <View style={styles.metaCell}>
                  <Text style={[styles.metaLbl, { color: palette.onNightMuted }]}>EST. COST</Text>
                  <Text style={[styles.metaVal, { color: g2 }]}>
                    {estCost ? inr(estCost) : '—'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })()
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  col: {
    gap: 16,
  },
  greet: {
    paddingTop: 4,
    paddingHorizontal: 2,
  },
  eyebrow: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
    letterSpacing: 1,
  },
  greetH1: {
    fontFamily: FONTS.displayExtra,
    fontSize: 28,
    lineHeight: 32,
    marginTop: 4,
    letterSpacing: -0.6,
  },
  hero: {
    borderRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 18,
    gap: 12,
    overflow: 'hidden',
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 8,
  },
  glowTopRight: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    right: -120,
    top: -150,
  },
  glowBottomLeft: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    left: -130,
    bottom: -160,
  },
  gaugeWrap: {
    position: 'relative',
    alignItems: 'center',
  },
  heroRead: {
    position: 'absolute',
    bottom: 4,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bigRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  bigNum: {
    fontFamily: FONTS.displayExtra,
    fontSize: 52,
    lineHeight: 54,
    letterSpacing: -2,
  },
  bigUnit: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
    marginLeft: 5,
  },
  heroSide: {
    gap: 14,
  },
  heroMsg: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
  },
  heroBold: {
    fontFamily: FONTS.monoBold,
    color: '#f3f6ff',
  },
  heroMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  metaCell: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  metaVal: {
    fontFamily: FONTS.monoBold,
    fontSize: 18,
  },
  metaLbl: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10.5,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  tilesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 20,
    padding: 14,
    gap: 4,
    shadowColor: '#0f1626',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.07,
    shadowRadius: 16,
    elevation: 3,
  },
  tileIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  tileVal: {
    fontFamily: FONTS.monoBold,
    fontSize: 21,
    letterSpacing: -0.6,
  },
  tileUnit: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  tileSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  tileSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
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
  link: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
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
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  tripInp: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 12,
    width: 108,
  },
  tripInput: {
    flex: 1,
    fontFamily: FONTS.monoBold,
    fontSize: 16,
    paddingVertical: 10,
  },
  tripPresets: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
  },
  tripChip: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: 'center',
  },
  tripChipText: {
    fontFamily: FONTS.monoBold,
    fontSize: 12,
  },
  tripResult: {
    borderRadius: 18,
    padding: 12,
    flexDirection: 'row',
    gap: 8,
  },
});
