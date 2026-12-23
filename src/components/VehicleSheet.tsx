import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, FUELS, hexWithAlpha, Palette } from '../constants/theme';
import { FuelKey, Vehicle } from '../types';

interface VehicleSheetProps {
  visible: boolean;
  vehicle: Vehicle | null;
  fillCount: number;
  g1: string;
  g2: string;
  palette: Palette;
  bottomInset: number;
  onClose: () => void;
  onSave: (data: { id?: string; name: string; fuel: FuelKey }) => void;
  onDelete: (id: string) => void;
}

export function VehicleSheet({
  visible,
  vehicle,
  fillCount,
  g1,
  g2,
  palette,
  bottomInset,
  onClose,
  onSave,
  onDelete,
}: VehicleSheetProps) {
  const [name, setName] = useState('');
  const [fuel, setFuel] = useState<FuelKey>('petrol');
  const [warn, setWarn] = useState('');
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(vehicle?.name || '');
      setFuel(vehicle?.fuel || 'petrol');
      setWarn('');
      setArmed(false);
    }
  }, [visible, vehicle]);

  const handleSave = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setWarn('Give the vehicle a name.');
      return;
    }
    onSave({ id: vehicle?.id, name: trimmed, fuel });
  };

  const handleDelete = () => {
    if (!vehicle) return;
    if (!armed) {
      setArmed(true);
      return;
    }
    onDelete(vehicle.id);
  };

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
              {vehicle ? 'Edit vehicle' : 'Add vehicle'}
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
              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted }]}>VEHICLE NAME</Text>
                <View
                  style={[
                    styles.inp,
                    {
                      backgroundColor: palette.surface2,
                      borderColor: warn ? palette.bad : 'transparent',
                    },
                  ]}
                >
                  <TextInput
                    value={name}
                    onChangeText={(t) => {
                      setName(t);
                      if (warn) setWarn('');
                    }}
                    placeholder="e.g. Swift VXi, Creta, Activa"
                    placeholderTextColor={palette.muted}
                    maxLength={40}
                    autoFocus={!vehicle}
                    style={[styles.input, { color: palette.ink }]}
                  />
                </View>
              </View>

              <View style={styles.field}>
                <Text style={[styles.label, { color: palette.muted }]}>FUEL TYPE</Text>
                <View style={styles.fuelGrid}>
                  {(Object.entries(FUELS) as [FuelKey, (typeof FUELS)[FuelKey]][]).map(([k, f]) => {
                    const isOn = fuel === k;
                    const fc = palette[f.colorKey];
                    return (
                      <Pressable
                        key={k}
                        onPress={() => setFuel(k)}
                        style={[
                          styles.fuelBtn,
                          {
                            borderColor: isOn ? fc : palette.line,
                            backgroundColor: isOn ? hexWithAlpha(fc, 0.12) : palette.surface,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.fuelDot,
                            {
                              backgroundColor: fc,
                              borderColor: hexWithAlpha(fc, 0.25),
                            },
                          ]}
                        />
                        <Text style={[styles.fuelLabel, { color: palette.ink }]}>{f.label}</Text>
                        <Text style={[styles.fuelEff, { color: palette.muted }]}>{f.eff}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {vehicle && fillCount > 0 ? (
                <Text style={[styles.hint, { color: palette.muted }]}>
                  Changing the fuel type keeps all {fillCount} fill-ups but changes the units they're shown in.
                </Text>
              ) : null}

              {warn ? <Text style={[styles.warn, { color: palette.bad }]}>{warn}</Text> : null}

              <View style={styles.btnRow}>
                {vehicle ? (
                  <Pressable
                    onPress={handleDelete}
                    style={[
                      styles.btn,
                      {
                        backgroundColor: armed ? palette.bad : palette.badSoft,
                      },
                    ]}
                  >
                    <Text style={[styles.btnText, { color: armed ? '#fff' : palette.bad }]}>
                      {armed
                        ? fillCount
                          ? `Delete with ${fillCount} fill-ups?`
                          : 'Tap again to delete'
                        : 'Delete'}
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable onPress={handleSave} style={{ flex: 1 }}>
                  <LinearGradient
                    colors={[g1, g2]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.btnPrimary}
                  >
                    <Text style={styles.btnPrimaryText}>{vehicle ? 'Save' : 'Add vehicle'}</Text>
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
    maxHeight: '90%',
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
    paddingBottom: 10,
  },
  field: {
    gap: 6,
  },
  label: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 11,
    letterSpacing: 0.8,
  },
  inp: {
    borderRadius: 16,
    borderWidth: 1.5,
    paddingHorizontal: 14,
  },
  input: {
    fontFamily: FONTS.body,
    fontSize: 16,
    paddingVertical: 12,
  },
  fuelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  fuelBtn: {
    width: '31%',
    flexGrow: 1,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 4,
  },
  fuelDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 3,
  },
  fuelLabel: {
    fontFamily: FONTS.bodyExtra,
    fontSize: 14,
  },
  fuelEff: {
    fontFamily: FONTS.bodySemi,
    fontSize: 11,
  },
  hint: {
    fontFamily: FONTS.body,
    fontSize: 12,
  },
  warn: {
    fontFamily: FONTS.bodyBold,
    fontSize: 12.5,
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
