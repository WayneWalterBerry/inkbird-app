import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

type Food = 'Beef' | 'Veal' | 'Lamb' | 'Pork';
type Taste = 'Rare' | 'M.Rare' | 'Medium';

/** MaterialCommunityIcons doesn't have a distinct "veal" glyph — reuse "cow" for both Beef and Veal, matched by label text instead. */
const FOODS: { key: Food; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
  { key: 'Beef', icon: 'cow' },
  { key: 'Veal', icon: 'cow' },
  { key: 'Lamb', icon: 'sheep' },
  { key: 'Pork', icon: 'pig' },
];

const TASTES: Taste[] = ['Rare', 'M.Rare', 'Medium'];

/**
 * Per-probe preset screen (food type, doneness, target temperature) —
 * mirrors /screen-shots/07-preset-food-doneness.jpg. The circular dial is a
 * static decorative placeholder for now (not yet draggable); wire that up
 * once this screen is connected to a real target-temperature value.
 */
export default function PresetScreen() {
  const { probeNumber } = useLocalSearchParams<{ probeNumber: string }>();
  const [food, setFood] = useState<Food>('Beef');
  const [taste, setTaste] = useState<Taste>('Rare');
  const [useCustom, setUseCustom] = useState(false);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Preset' }} />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionLabel}>Food</Text>
        <View style={styles.foodRow}>
          {FOODS.map((f) => {
            const selected = f.key === food;
            return (
              <TouchableOpacity
                key={f.key}
                style={styles.foodItem}
                onPress={() => setFood(f.key)}
              >
                <View
                  style={[
                    styles.foodIconWrap,
                    selected && { borderColor: colors.selection },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={f.icon}
                    size={30}
                    color={selected ? colors.selection : colors.textSecondary}
                  />
                </View>
                <Text
                  style={[
                    styles.foodLabel,
                    selected && { color: colors.textPrimary },
                  ]}
                >
                  {f.key}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>Taste</Text>
        <View style={styles.tasteRow}>
          {TASTES.map((t) => {
            const selected = t === taste;
            return (
              <TouchableOpacity
                key={t}
                style={[
                  styles.tastePill,
                  { borderColor: selected ? colors.selection : colors.divider },
                ]}
                onPress={() => setTaste(t)}
              >
                <Text
                  style={[
                    styles.tasteLabel,
                    { color: selected ? colors.selection : colors.textSecondary },
                  ]}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.tempHeaderRow}>
          <Text style={styles.sectionLabel}>Temperature</Text>
          <View style={styles.tempToggleRow}>
            <TouchableOpacity
              style={[styles.tempToggle, !useCustom && styles.tempToggleActive]}
              onPress={() => setUseCustom(false)}
            >
              <Text
                style={[
                  styles.tempToggleLabel,
                  { color: !useCustom ? colors.background : colors.textSecondary },
                ]}
              >
                Default
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tempToggle, useCustom && styles.tempToggleActive]}
              onPress={() => setUseCustom(true)}
            >
              <Text
                style={[
                  styles.tempToggleLabel,
                  { color: useCustom ? colors.background : colors.textSecondary },
                ]}
              >
                Custom
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tempValueBox}>
          <Text style={styles.tempValueText}>120</Text>
          <Text style={styles.tempValueUnit}>°F</Text>
        </View>

        <View style={styles.dial}>
          <Text style={styles.dialLabel}>MAXIMUM{'\n'}VALUE</Text>
        </View>

        <TouchableOpacity style={styles.setupButton}>
          <Text style={styles.setupButtonText}>Set up</Text>
        </TouchableOpacity>

        <Text style={styles.debugLabel}>Probe {probeNumber}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 40 },
  sectionLabel: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  foodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },
  foodItem: { alignItems: 'center' },
  foodIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  foodLabel: { color: colors.textSecondary, fontSize: 13 },
  tasteRow: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  tastePill: {
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginRight: 12,
  },
  tasteLabel: { fontSize: 14, fontWeight: '500' },
  tempHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  tempToggleRow: {
    flexDirection: 'row',
    backgroundColor: colors.panel,
    borderRadius: 16,
    padding: 2,
  },
  tempToggle: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  tempToggleActive: { backgroundColor: colors.textPrimary },
  tempToggleLabel: { fontSize: 13, fontWeight: '500' },
  tempValueBox: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'flex-start',
    borderWidth: 1.5,
    borderColor: colors.divider,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  tempValueText: { color: colors.selection, fontSize: 28, fontWeight: '600' },
  tempValueUnit: { color: colors.selection, fontSize: 14, marginTop: 4, marginLeft: 2 },
  dial: {
    alignSelf: 'center',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 2,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  dialLabel: {
    color: colors.textDim,
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '600',
  },
  setupButton: {
    backgroundColor: colors.accent,
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
  },
  setupButtonText: { color: colors.textPrimary, fontSize: 16, fontWeight: '600' },
  debugLabel: { color: colors.textDim, fontSize: 11, marginTop: 16, textAlign: 'center' },
});
