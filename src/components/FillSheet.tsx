import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { FONTS, hexWithAlpha, Palette, THEMES } from '../constants/theme';
import { FillUp, Vehicle } from '../types';
import { derive } from '../utils/calculations';
import { fmt, fuelOf, inr, MON, newId, ok, pd, pnum, today, ymd } from '../utils/format';

type CalcField = 'price' | 'qty' | 'amount';

interface FillSheetProps {
  visible: boolean;
  editingFill: FillUp | null;
  vehicles: Vehicle[];
  fills: FillUp[];
  initialVehicleId: string;
  palette: Palette;
  bottomInset: number;
  onClose: () => void;
  onSave: (fill: FillUp, wasEdit: boolean) => void;
  onDelete: (fill: FillUp) => void;
}

export function FillSheet({
  visible,
  editingFill,
  vehicles,
  fills,
  initialVehicleId,
  palette,
  bottomInset,
  onClose,
  onSave,
  onDelete,
}: FillSheetProps) {
  const [vid, setVid] = useState(initialVehicleId);
  const [date, setDate] = useState(today());
  const [odoStr, setOdoStr] = useState('');
  const [qtyStr, setQtyStr] = useState('');
  const [priceStr, setPriceStr] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [remainRangeStr, setRemainRangeStr] = useState('');
  const [station, setStation] = useState('');
  const [note, setNote] = useState('');
  const [missed, setMissed] = useState(false);
  const [edited, setEdited] = useState<CalcField[]>(['qty', 'price']);
  const [moreOpen, setMoreOpen] = useState(false);
  const [armed, setArmed] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [errField, setErrField] = useState<'odo' | 'price' | 'qty' | 'amount' | null>(null);

  useEffect(() => {
    if (!visible) return;
    const targetVid = editingFill
      ? editingFill.vehicleId
      : initialVehicleId || (vehicles[0] ? vehicles[0].id : '');
    const vf = fills
      .filter((f) => f.vehicleId === targetVid && (!editingFill || f.id !== editingFill.id))
      .sort((a, b) => b.odo - a.odo);
    const lastF = vf[0];

    setVid(targetVid);
    setDate(editingFill ? editingFill.date : today());
    setOdoStr(editingFill ? String(editingFill.odo) : '');
    setQtyStr(editingFill ? String(editingFill.qty) : '');
    setPriceStr(editingFill ? String(editingFill.price) : lastF ? String(lastF.price) : '');
    setAmountStr(editingFill ? String(editingFill.amount) : '');
    setRemainRangeStr(
      editingFill && editingFill.remainRange != null ? String(editingFill.remainRange) : ''
    );
    setStation(editingFill ? editingFill.station || '' : lastF?.station || '');
    setNote(editingFill ? editingFill.note || '' : '');
    setMissed(editingFill ? editingFill.missed : false);
    setEdited(['qty', 'price']);
    setMoreOpen(Boolean(editingFill && (editingFill.missed || editingFill.note)));
    setArmed(false);
    setErrMsg('');
    setErrField(null);
  }, [visible, editingFill, initialVehicleId]);

  const vehicle = vehicles.find((v) => v.id === vid) || vehicles[0];
  const fu = fuelOf(vehicle);
  const [g1, g2] = vehicle ? THEMES[vehicle.fuel] || THEMES.petrol : THEMES.petrol;
  const accent = g1;

  const autoField: CalcField =
    (['price', 'qty', 'amount'] as CalcField[]).find((k) => !edited.includes(k)) || 'amount';

  const lastF = useMemo(() => {
    return fills
      .filter((f) => f.vehicleId === vid && (!editingFill || f.id !== editingFill.id))
      .sort((a, b) => b.odo - a.odo)[0];
  }, [fills, vid, editingFill]);

  const stations = useMemo(() => {
    return [...new Set(fills.map((f) => f.station).filter(Boolean))].slice(0, 12);
  }, [fills]);

  const handleVehicleSwitch = (newVid: string) => {
    setVid(newVid);
    const lf = fills
      .filter((f) => f.vehicleId === newVid && (!editingFill || f.id !== editingFill.id))
      .sort((a, b) => b.odo - a.odo)[0];
    if (!editingFill && lf && !priceStr) {
      setPriceStr(String(lf.price));
    }
  };

  const applyCalc = (nextEdited: CalcField[], pStr: string, qStr: string, aStr: string) => {
    const miss: CalcField =
      (['price', 'qty', 'amount'] as CalcField[]).find((k) => !nextEdited.includes(k)) || 'amount';
    const p = pnum(pStr);
    const q = pnum(qStr);
    const a = pnum(aStr);

    if (miss === 'amount') {
      if (p && q) setAmountStr((p * q).toFixed(2).replace(/\.00$/, ''));
      else setAmountStr('');
    } else if (miss === 'qty') {
      if (p && a) setQtyStr((a / p).toFixed(2));
      else setQtyStr('');
    } else if (miss === 'price') {
      if (q && a) setPriceStr((a / q).toFixed(2));
      else setPriceStr('');
    }
  };

  const onChangeCalcField = (field: CalcField, val: string) => {
    setErrMsg('');
    setErrField(null);
    const nextEdited = [field, ...edited.filter((x) => x !== field)].slice(0, 2);
    setEdited(nextEdited);

    let p = priceStr;
    let q = qtyStr;
    let a = amountStr;
    if (field === 'price') {
      setPriceStr(val);
      p = val;
    } else if (field === 'qty') {
      setQtyStr(val);
      q = val;
    } else {
      setAmountStr(val);
      a = val;
    }
    applyCalc(nextEdited, p, q, a);
  };

  const handleQuickAmount = (amt: number) => {
    Haptics.selectionAsync().catch(() => {});
    setErrMsg('');
    setErrField(null);
    const val = String(amt);
    let nextEdited: CalcField[] = (['amount', ...edited.filter((x) => x !== 'amount')] as CalcField[]).slice(0, 2);
    if (!nextEdited.includes('price') && pnum(priceStr)) {
      nextEdited = ['amount', 'price'];
    }
    setEdited(nextEdited);
    setAmountStr(val);
    applyCalc(nextEdited, priceStr, qtyStr, val);
  };

  const shiftDate = (days: number) => {
    const base = /^\d{4}-\d{2}-\d{2}$/.test(date) ? pd(date) : new Date();
    base.setDate(base.getDate() + days);
    const maxD = new Date();
    if (base > maxD) return;
    setDate(ymd(base));
  };

  const preview = useMemo(() => {
    const odo = pnum(odoStr);
    const qty = pnum(qtyStr);
    const amount = pnum(amountStr);
    const others = fills.filter((x) => x.vehicleId === vid && x.id !== editingFill?.id);
    const msgs: string[] = [];
    let dist = '—';
    let mil = '—';
    let ckm = '—';
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : today();

    if (ok(odo) && odo > 0) {
      const prev = others.filter((x) => x.odo < odo).sort((a, b) => b.odo - a.odo)[0];
      if (prev) dist = `${fmt(odo - prev.odo)} km`;
      if (others.some((x) => x.odo === odo)) {
        msgs.push('Another fill-up already has this odometer reading.');
      }
      if (others.some((x) => x.date < validDate && x.odo > odo)) {
        msgs.push('This reading is lower than an earlier fill-up. Check the number or the date.');
      }
      if (prev && odo - prev.odo > 3000) {
        msgs.push(
          'That’s over 3,000 km since the last entry. If you skipped logging a fill, turn on “I missed logging a fill” under More details.'
        );
      }
      if (ok(qty) && qty > 0) {
        const tempFill: FillUp = {
          kind: 'fill',
          id: editingFill?.id || '__preview__',
          vehicleId: vid,
          date: validDate,
          odo,
          price: pnum(priceStr) || 0,
          qty,
          amount: amount || 0,
          full: true,
          missed,
          station: station.trim(),
          note: note.trim(),
        };
        const D = derive([...others, tempFill]);
        const d = D.get(tempFill.id);
        if (d && ok(d.mileage)) mil = `${fmt(d.mileage, 1)} ${fu.eff}`;
        else if (!others.some((x) => x.odo < odo)) mil = 'next fill';
        if (d && d.delta && ok(amount) && !missed) ckm = inr(amount / d.delta, 2);
      }
    }

    if (vehicle?.tank && ok(qty) && qty > vehicle.tank * 1.1) {
      msgs.push(`That’s more than your ${fmt(vehicle.tank)} ${fu.unit} tank holds.`);
    }

    return { dist, mil, ckm, msgs };
  }, [odoStr, qtyStr, priceStr, amountStr, date, missed, vid, fills, editingFill, vehicle, fu, station, note]);

  const handleSubmit = () => {
    const odo = pnum(odoStr);
    const price = pnum(priceStr);
    const qty = pnum(qtyStr);
    const amount = pnum(amountStr);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date.trim()) ? date.trim() : today();

    if (!ok(odo) || odo <= 0) {
      setErrField('odo');
      setErrMsg('Enter the odometer reading in km.');
      return;
    }
    if (!ok(price) || price <= 0 || !ok(qty) || qty <= 0 || !ok(amount) || amount <= 0) {
      const f = !ok(price) || price <= 0 ? 'price' : !ok(amount) || amount <= 0 ? 'amount' : 'qty';
      setErrField(f);
      setErrMsg('Fill in two of price, quantity and amount.');
      return;
    }

    const rawRemain = pnum(remainRangeStr);
    const remainRange =
      ok(rawRemain) && rawRemain >= 0 ? Math.round(rawRemain * 10) / 10 : null;

    const saved: FillUp = {
      kind: 'fill',
      id: editingFill ? editingFill.id : newId('f'),
      vehicleId: vid,
      date: validDate,
      odo: Math.round(odo * 10) / 10,
      price: Math.round(price * 100) / 100,
      qty: Math.round(qty * 1000) / 1000,
      amount: Math.round(amount * 100) / 100,
      full: true,
      missed,
      remainRange,
      station: station.trim(),
      note: note.trim(),
      sample: Boolean(vehicle?.sample),
    };
    onSave(saved, Boolean(editingFill));
  };

  const handleDelete = () => {
    if (!editingFill) return;
    if (!armed) {
      setArmed(true);
      return;
    }
    onDelete(editingFill);
  };

  const warnText = errMsg || preview.msgs.join(' ');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: palette.surface,
              paddingBottom: Math.max(bottomInset, 18),
            },
          ]}
        >
          <View style={[styles.grab, { backgroundColor: palette.line }]} />
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.ink }]}>
              {editingFill ? 'Edit fill-up' : 'New fill-up'}
            </Text>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: palette.surface2 }]}
            >
              <Text style={[styles.closeText, { color: palette.ink }]}>✕</Text>
            </Pressable>
          </View>

          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={styles.form}>
              {vehicles.length > 1 && (
                <View style={styles.field}>
                  <Text style={[styles.label, { color: palette.muted }]}>VEHICLE</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={[styles.seg, { backgroundColor: palette.surface2 }]}
                  >
                    {vehicles.map((v) => {
                      const isOn = v.id === vid;
                      return (
                        <Pressable key={v.id} onPress={() => handleVehicleSwitch(v.id)}>
                          {isOn ? (
                            <LinearGradient
                              colors={[g1, g2]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.segBtn}
                            >
                              <Text style={[styles.segText, { color: '#fff' }]}>{v.name}</Text>
                            </LinearGradient>
                          ) : (
                            <View style={styles.segBtn}>
                              <Text style={[styles.segText, { color: palette.muted }]}>{v.name}</Text>
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              <View style={styles.row2}>
                <View style={styles.fieldFlex}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: palette.muted }]}>DATE</Text>
                    <View style={styles.quickDateRow}>
                      <Pressable onPress={() => shiftDate(-1)}>
                        <Text style={[styles.quickDate, { color: accent }]}>-1d</Text>
                      </Pressable>
                      <Pressable onPress={() => setDate(today())}>
                        <Text style={[styles.quickDate, { color: accent }]}>Today</Text>
                      </Pressable>
                    </View>
                  </View>
                  <View style={[styles.inp, { backgroundColor: palette.surface2 }]}>
                    <TextInput
                      value={date}
                      onChangeText={setDate}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={palette.muted}
                      keyboardType="numbers-and-punctuation"
                      style={[styles.input, { color: palette.ink, fontFamily: FONTS.monoBold, fontSize: 15 }]}
                    />
                  </View>
                </View>

                <View style={styles.fieldFlex}>
                  <Text style={[styles.label, { color: palette.muted }]}>ODOMETER NOW</Text>
                  <View
                    style={[
                      styles.inp,
                      styles.inpMeter,
                      {
                        backgroundColor: palette.night,
                        borderColor: errField === 'odo' ? palette.bad : 'transparent',
                      },
                    ]}
                  >
                    <TextInput
                      value={odoStr}
                      onChangeText={(t) => {
                        setOdoStr(t);
                        if (errField === 'odo') {
                          setErrField(null);
                          setErrMsg('');
                        }
                      }}
                      placeholder={lastF ? String(Math.round(lastF.odo + 300)) : 'e.g. 45210'}
                      placeholderTextColor="rgba(255,255,255,0.28)"
                      keyboardType="numeric"
                      autoFocus={!editingFill}
                      style={[styles.inputMeter, { color: palette.onNight }]}
                    />
                    <Text style={[styles.suf, { color: palette.onNightMuted }]}>km</Text>
                  </View>
                </View>
              </View>

              <Text style={[styles.hint, { color: palette.muted, marginTop: -6 }]}>
                {lastF
                  ? `Last reading ${fmt(lastF.odo)} km on ${pd(lastF.date).getDate()} ${MON[pd(lastF.date).getMonth()]}`
                  : 'Type the total km shown on your dashboard'}
              </Text>

              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted }]}>
                  REMAINING RANGE (OPTIONAL)
                </Text>
                <View style={[styles.inp, { backgroundColor: palette.surface2 }]}>
                  <TextInput
                    value={remainRangeStr}
                    onChangeText={setRemainRangeStr}
                    placeholder="e.g. 45 (km left on dash before fill)"
                    placeholderTextColor={palette.muted}
                    keyboardType="numeric"
                    style={[styles.inputMono, { color: palette.ink }]}
                  />
                  <Text style={[styles.suf, { color: palette.muted }]}>km</Text>
                </View>
              </View>

              <View style={styles.row2}>
                <View style={styles.fieldFlex}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: palette.muted }]}>FUEL FILLED</Text>
                    {autoField === 'qty' && (
                      <View style={[styles.autoTag, { backgroundColor: hexWithAlpha(accent, 0.14) }]}>
                        <Text style={[styles.autoText, { color: accent }]}>AUTO</Text>
                      </View>
                    )}
                  </View>
                  <View
                    style={[
                      styles.inp,
                      {
                        backgroundColor: autoField === 'qty' ? palette.surface : palette.surface2,
                        borderColor:
                          errField === 'qty'
                            ? palette.bad
                            : autoField === 'qty'
                              ? palette.line
                              : 'transparent',
                        borderStyle: autoField === 'qty' ? 'dashed' : 'solid',
                      },
                    ]}
                  >
                    <TextInput
                      value={qtyStr}
                      onChangeText={(t) => onChangeCalcField('qty', t)}
                      placeholder="0.00"
                      placeholderTextColor={palette.muted}
                      keyboardType="decimal-pad"
                      style={[styles.inputBig, { color: palette.ink }]}
                    />
                    <Text style={[styles.suf, { color: palette.muted }]}>{fu.unit}</Text>
                  </View>
                </View>

                <View style={styles.fieldFlex}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: palette.muted }]}>PRICE</Text>
                    {autoField === 'price' && (
                      <View style={[styles.autoTag, { backgroundColor: hexWithAlpha(accent, 0.14) }]}>
                        <Text style={[styles.autoText, { color: accent }]}>AUTO</Text>
                      </View>
                    )}
                  </View>
                  <View
                    style={[
                      styles.inp,
                      {
                        backgroundColor: autoField === 'price' ? palette.surface : palette.surface2,
                        borderColor:
                          errField === 'price'
                            ? palette.bad
                            : autoField === 'price'
                              ? palette.line
                              : 'transparent',
                        borderStyle: autoField === 'price' ? 'dashed' : 'solid',
                      },
                    ]}
                  >
                    <Text style={[styles.pre, { color: palette.muted }]}>₹</Text>
                    <TextInput
                      value={priceStr}
                      onChangeText={(t) => onChangeCalcField('price', t)}
                      placeholder={fu.priceHint}
                      placeholderTextColor={palette.muted}
                      keyboardType="decimal-pad"
                      style={[styles.inputMono, { color: palette.ink }]}
                    />
                    <Text style={[styles.suf, { color: palette.muted }]}>/{fu.unit}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.field}>
                <View style={styles.labelRow}>
                  <Text style={[styles.label, { color: palette.muted }]}>TOTAL PAID</Text>
                  {autoField === 'amount' && (
                    <View style={[styles.autoTag, { backgroundColor: hexWithAlpha(accent, 0.14) }]}>
                      <Text style={[styles.autoText, { color: accent }]}>AUTO</Text>
                    </View>
                  )}
                </View>
                <View
                  style={[
                    styles.inp,
                    {
                      backgroundColor: autoField === 'amount' ? palette.surface : palette.surface2,
                      borderColor:
                        errField === 'amount'
                          ? palette.bad
                          : autoField === 'amount'
                            ? palette.line
                            : 'transparent',
                      borderStyle: autoField === 'amount' ? 'dashed' : 'solid',
                    },
                  ]}
                >
                  <Text style={[styles.pre, { color: palette.muted }]}>₹</Text>
                  <TextInput
                    value={amountStr}
                    onChangeText={(t) => onChangeCalcField('amount', t)}
                    placeholder="0"
                    placeholderTextColor={palette.muted}
                    keyboardType="decimal-pad"
                    style={[styles.inputMono, { color: palette.ink }]}
                  />
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.stationChips}
                >
                  {[500, 1000, 1500, 2000, 3000].map((amt) => {
                    const isSel = amountStr === String(amt);
                    return (
                      <Pressable
                        key={amt}
                        onPress={() => handleQuickAmount(amt)}
                        style={[
                          styles.stationChip,
                          {
                            backgroundColor: isSel ? hexWithAlpha(accent, 0.14) : palette.surface2,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.stationChipText,
                            { color: isSel ? accent : palette.muted, fontFamily: FONTS.monoBold },
                          ]}
                        >
                          ₹{amt.toLocaleString('en-IN')}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
                <Text style={[styles.hint, { color: palette.muted }]}>
                  Worked out from fuel × price. If you only know the amount paid, type it here instead.
                </Text>
              </View>

              <View style={[styles.preview, { backgroundColor: palette.night }]}>
                <View style={styles.prevCell}>
                  <Text style={[styles.prevLabel, { color: palette.onNightMuted }]}>SINCE LAST</Text>
                  <Text style={[styles.prevVal, { color: palette.onNight }]} numberOfLines={1}>
                    {preview.dist}
                  </Text>
                </View>
                <View style={styles.prevCell}>
                  <Text style={[styles.prevLabel, { color: palette.onNightMuted }]}>MILEAGE</Text>
                  <Text style={[styles.prevVal, { color: g2 }]} numberOfLines={1}>
                    {preview.mil}
                  </Text>
                </View>
                <View style={styles.prevCell}>
                  <Text style={[styles.prevLabel, { color: palette.onNightMuted }]}>COST / KM</Text>
                  <Text style={[styles.prevVal, { color: palette.onNight }]} numberOfLines={1}>
                    {preview.ckm}
                  </Text>
                </View>
              </View>

              {warnText ? (
                <Text style={[styles.warn, { color: errMsg ? palette.bad : palette.warn }]}>
                  {warnText}
                </Text>
              ) : null}

              <Pressable onPress={() => setMoreOpen((v) => !v)} style={styles.moreToggle}>
                <Text style={[styles.moreText, { color: accent }]}>
                  {moreOpen ? '▾ More details' : '▸ More details'}
                </Text>
              </Pressable>

              {moreOpen && (
                <View style={styles.moreBody}>
                  <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.muted }]}>FUEL STATION</Text>
                    <View style={[styles.inp, { backgroundColor: palette.surface2 }]}>
                      <TextInput
                        value={station}
                        onChangeText={setStation}
                        placeholder="e.g. HP, Andheri East"
                        placeholderTextColor={palette.muted}
                        maxLength={60}
                        style={[styles.input, { color: palette.ink }]}
                      />
                    </View>
                    {stations.length > 0 && (
                      <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.stationChips}
                      >
                        {stations.map((s) => (
                          <Pressable
                            key={s}
                            onPress={() => setStation(s)}
                            style={[
                              styles.stationChip,
                              {
                                backgroundColor:
                                  station === s ? hexWithAlpha(accent, 0.14) : palette.surface2,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.stationChipText,
                                { color: station === s ? accent : palette.muted },
                              ]}
                            >
                              {s}
                            </Text>
                          </Pressable>
                        ))}
                      </ScrollView>
                    )}
                  </View>

                  <View style={styles.field}>
                    <Text style={[styles.label, { color: palette.muted }]}>NOTE</Text>
                    <View style={[styles.inp, { backgroundColor: palette.surface2 }]}>
                      <TextInput
                        value={note}
                        onChangeText={setNote}
                        placeholder="e.g. highway trip, AC on"
                        placeholderTextColor={palette.muted}
                        maxLength={140}
                        style={[styles.input, { color: palette.ink }]}
                      />
                    </View>
                  </View>

                  <Pressable
                    onPress={() => setMissed((m) => !m)}
                    style={[styles.toggleCard, { backgroundColor: palette.surface2 }]}
                  >
                    <View style={styles.toggleTextCol}>
                      <Text style={[styles.toggleTitle, { color: palette.ink }]}>
                        I missed logging a fill before this
                      </Text>
                      <Text style={[styles.toggleSub, { color: palette.muted }]}>
                        Skips this mileage reading so your average stays correct
                      </Text>
                    </View>
                    <Switch
                      value={missed}
                      onValueChange={setMissed}
                      trackColor={{ false: palette.line, true: g1 }}
                      thumbColor="#fff"
                    />
                  </Pressable>
                </View>
              )}

              <View style={styles.btnRow}>
                {editingFill ? (
                  <Pressable
                    onPress={handleDelete}
                    style={[
                      styles.btn,
                      { backgroundColor: armed ? palette.bad : palette.badSoft },
                    ]}
                  >
                    <Text style={[styles.btnText, { color: armed ? '#fff' : palette.bad }]}>
                      {armed ? 'Tap again to delete' : 'Delete'}
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable onPress={handleSubmit} style={{ flex: 1 }}>
                  <LinearGradient
                    colors={[g1, g2]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.btnPrimary}
                  >
                    <Text style={styles.btnPrimaryText}>
                      {editingFill ? 'Save changes' : 'Save fill-up'}
                    </Text>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(5,10,24,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 8,
    maxHeight: '92%',
  },
  grab: {
    width: 42,
    height: 5,
    borderRadius: 9,
    alignSelf: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontFamily: FONTS.displayExtra,
    fontSize: 23,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 17,
    fontWeight: '600',
  },
  form: {
    gap: 14,
    paddingBottom: 14,
  },
  field: {
    gap: 6,
  },
  fieldFlex: {
    flex: 1,
    gap: 6,
  },
  row2: {
    flexDirection: 'row',
    gap: 10,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickDate: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11.5,
  },
  seg: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 5,
    gap: 4,
  },
  segBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  segText: {
    fontFamily: FONTS.bodyBold,
    fontSize: 13.5,
  },
  inp: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
    paddingHorizontal: 14,
    gap: 6,
  },
  inpMeter: {
    paddingVertical: 2,
  },
  input: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 16,
    paddingVertical: 11,
  },
  inputMono: {
    flex: 1,
    fontFamily: FONTS.monoBold,
    fontSize: 16,
    paddingVertical: 11,
  },
  inputBig: {
    flex: 1,
    fontFamily: FONTS.monoBold,
    fontSize: 22,
    paddingVertical: 8,
  },
  inputMeter: {
    flex: 1,
    fontFamily: FONTS.monoBold,
    fontSize: 21,
    paddingVertical: 8,
    letterSpacing: 1,
  },
  pre: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 14,
  },
  suf: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 13,
  },
  autoTag: {
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 6,
  },
  autoText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  hint: {
    fontFamily: FONTS.body,
    fontSize: 12,
  },
  preview: {
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    gap: 8,
  },
  prevCell: {
    flex: 1,
  },
  prevLabel: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 10,
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  prevVal: {
    fontFamily: FONTS.monoBold,
    fontSize: 16,
  },
  warn: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
  },
  moreToggle: {
    paddingVertical: 4,
  },
  moreText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 13.5,
  },
  moreBody: {
    gap: 14,
  },
  stationChips: {
    gap: 6,
    paddingTop: 4,
  },
  stationChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  stationChipText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 12,
    borderRadius: 16,
  },
  toggleTextCol: {
    flex: 1,
  },
  toggleTitle: {
    fontFamily: FONTS.bodyBold,
    fontSize: 14,
  },
  toggleSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  btn: {
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 14,
  },
  btnPrimary: {
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: {
    color: '#fff',
    fontFamily: FONTS.bodyExtra,
    fontSize: 15,
  },
});
