import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FONTS, Palette } from '../constants/theme';

interface CsvSheetProps {
  visible: boolean;
  csvText: string;
  g1: string;
  g2: string;
  palette: Palette;
  bottomInset: number;
  onClose: () => void;
  onCopy: () => void;
  onShare: () => void;
}

export function CsvSheet({
  visible,
  csvText,
  g1,
  g2,
  palette,
  bottomInset,
  onClose,
  onCopy,
  onShare,
}: CsvSheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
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
            <Text style={[styles.title, { color: palette.ink }]}>Your CSV</Text>
            <Pressable
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: palette.surface2 }]}
            >
              <Text style={[styles.closeText, { color: palette.ink }]}>✕</Text>
            </Pressable>
          </View>

          <Text style={[styles.hint, { color: palette.muted }]}>
            Share as a .csv file or copy this into a spreadsheet.
          </Text>

          <ScrollView style={[styles.csvBox, { backgroundColor: palette.surface2 }]}>
            <TextInput
              value={csvText}
              editable={false}
              multiline
              scrollEnabled={false}
              style={[styles.csvText, { color: palette.ink }]}
            />
          </ScrollView>

          <View style={styles.btnRow}>
            <Pressable
              onPress={onShare}
              style={[styles.btn, { backgroundColor: palette.surface2 }]}
            >
              <Text style={[styles.btnText, { color: palette.ink }]}>Share file</Text>
            </Pressable>

            <Pressable onPress={onCopy} style={{ flex: 1 }}>
              <LinearGradient
                colors={[g1, g2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.btnPrimary}
              >
                <Text style={styles.btnPrimaryText}>Copy CSV</Text>
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </View>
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
    maxHeight: '85%',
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
    marginBottom: 10,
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
  hint: {
    fontFamily: FONTS.body,
    fontSize: 12.5,
    marginBottom: 10,
  },
  csvBox: {
    borderRadius: 14,
    padding: 12,
    maxHeight: 220,
    marginBottom: 14,
  },
  csvText: {
    fontFamily: FONTS.mono,
    fontSize: 11.5,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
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
