import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { colors } from '../theme/colors';

/**
 * Per-probe timer screen — mirrors /screen-shots/08-timer-set.jpg. The H/M/S
 * values are shown as static "wheel-style" displays (with faint
 * neighboring-value hints) rather than true scrollable wheel pickers for
 * now; swap in a real gesture-based picker once this is wired to live data.
 */
export default function TimerScreen() {
  const { probeNumber } = useLocalSearchParams<{ probeNumber: string }>();
  const [hours] = useState(0);
  const [minutes] = useState(20);
  const [seconds] = useState(15);
  const [remarks, setRemarks] = useState('');

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'TIMER',
          headerRight: () => <Text style={styles.headerRightText}>Sound</Text>,
        }}
      />

      <View style={styles.wheelRow}>
        <WheelColumn value={hours} suffix="H" />
        <WheelColumn value={minutes} suffix="M" />
        <WheelColumn value={seconds} suffix="S" />
      </View>

      <Text style={styles.remarksLabel}>REMARKS</Text>
      <View style={styles.remarksBox}>
        <TextInput
          style={styles.remarksInput}
          value={remarks}
          onChangeText={(text) => setRemarks(text.slice(0, 200))}
          placeholder=""
          placeholderTextColor={colors.textDim}
          multiline
          maxLength={200}
        />
      </View>
      <Text style={styles.charCount}>{remarks.length}/200</Text>

      <View style={styles.buttonsRow}>
        <TouchableOpacity style={styles.removeButton}>
          <Text style={styles.removeButtonText}>Remove</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.setupButton}>
          <Text style={styles.setupButtonText}>Set up</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.debugLabel}>Probe {probeNumber}</Text>
    </View>
  );
}

function WheelColumn({ value, suffix }: { value: number; suffix: string }) {
  const padded = value.toString().padStart(1, '0');
  return (
    <View style={styles.wheelColumn}>
      <Text style={styles.wheelGhost}>{(value + 19) % 60}</Text>
      <View style={styles.wheelCurrentRow}>
        <View style={styles.wheelCurrentBox}>
          <Text style={styles.wheelCurrentText}>{padded}</Text>
        </View>
        <Text style={styles.wheelSuffix}>{suffix}</Text>
      </View>
      <Text style={styles.wheelGhost}>{(value + 1) % 60}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20 },
  headerRightText: { color: colors.textSecondary, fontSize: 15, marginRight: 4 },
  wheelRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 48,
  },
  wheelColumn: { alignItems: 'center', marginHorizontal: 12 },
  wheelGhost: { color: colors.textDim, fontSize: 18, opacity: 0.4 },
  wheelCurrentRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  wheelCurrentBox: {
    backgroundColor: colors.panel,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    marginRight: 8,
  },
  wheelCurrentText: { color: colors.selection, fontSize: 32, fontWeight: '700' },
  wheelSuffix: { color: colors.textPrimary, fontSize: 18 },
  remarksLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    letterSpacing: 1,
    marginBottom: 10,
  },
  remarksBox: {
    backgroundColor: colors.panel,
    borderRadius: 12,
    minHeight: 140,
    padding: 12,
  },
  remarksInput: { color: colors.textPrimary, fontSize: 15, flex: 1, textAlignVertical: 'top' },
  charCount: {
    color: colors.textDim,
    fontSize: 12,
    textAlign: 'right',
    marginTop: 6,
  },
  buttonsRow: {
    flexDirection: 'row',
    marginTop: 24,
  },
  removeButton: {
    flex: 1,
    backgroundColor: colors.panel,
    borderRadius: 22,
    paddingVertical: 14,
    alignItems: 'center',
    marginRight: 12,
  },
  removeButtonText: { color: colors.textPrimary, fontSize: 15, fontWeight: '500' },
  setupButton: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 22,
    paddingVertical: 14,
    alignItems: 'center',
  },
  setupButtonText: { color: colors.textPrimary, fontSize: 15, fontWeight: '600' },
  debugLabel: { color: colors.textDim, fontSize: 11, marginTop: 24, textAlign: 'center' },
});
