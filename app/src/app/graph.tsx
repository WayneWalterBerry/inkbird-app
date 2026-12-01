import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Line, Polyline, Text as SvgText } from 'react-native-svg';
import { colors } from '../theme/colors';

const CHART_WIDTH = 310;
const CHART_HEIGHT = 220;
const CHART_TOP_PADDING = 14;
const Y_MIN = 60;
const Y_MAX = 67;
const X_LABELS = ['00', '11:15', '11:30', '11:45', '12:00', '12:15'];

/** Mock series approximating the curve seen in /screen-shots/06-history-graph.jpg */
const MOCK_SERIES = [62.2, 62.4, 62.3, 62.6, 62.7, 62.6, 62.8, 63.0, 62.9, 63.1, 63.2, 63.1, 63.3, 63.3];

function buildPoints(series: number[]): string {
  const stepX = CHART_WIDTH / (series.length - 1);
  return series
    .map((value, i) => {
      const x = i * stepX;
      const clamped = Math.max(Y_MIN, Math.min(Y_MAX, value));
      const y = CHART_HEIGHT - ((clamped - Y_MIN) / (Y_MAX - Y_MIN)) * CHART_HEIGHT;
      return `${x},${y}`;
    })
    .join(' ');
}

/**
 * Per-probe temperature history screen — mirrors
 * /screen-shots/06-history-graph.jpg. Uses mock data for now; swap
 * `MOCK_SERIES` for a real time-series once historical storage/wiring to
 * the live device exists.
 */
export default function GraphScreen() {
  const { probeNumber: probeNumberParam } = useLocalSearchParams<{ probeNumber: string }>();
  const [selectedProbe, setSelectedProbe] = useState(Number(probeNumberParam) || 1);

  const points = useMemo(() => buildPoints(MOCK_SERIES), []);
  const currentTemp = MOCK_SERIES[MOCK_SERIES.length - 1];
  const yTicks = useMemo(() => {
    const ticks: number[] = [];
    for (let v = Y_MAX; v >= Y_MIN; v--) ticks.push(v);
    return ticks;
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'GRAPH',
          headerRight: () => (
            <Ionicons name="share-outline" size={22} color={colors.textPrimary} />
          ),
        }}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoCard}>
          <View style={styles.infoColumn}>
            <MaterialCommunityIcons name="brush" size={24} color={colors.textSecondary} />
            <Text style={styles.infoLabel}>No settings</Text>
          </View>
          <View style={styles.infoColumn}>
            <Ionicons name="thermometer-outline" size={24} color={colors.textSecondary} />
            <Text style={styles.infoLabel}>No settings</Text>
          </View>
          <View style={[styles.infoColumn, { alignItems: 'flex-end' }]}>
            <Text style={styles.currentTempLabel}>Current temp</Text>
            <View style={styles.currentTempRow}>
              <Text style={styles.currentTempValue}>{Math.round(currentTemp)}</Text>
              <Text style={styles.currentTempUnit}>°F</Text>
            </View>
          </View>
        </View>

        <View style={styles.legendRow}>
          <LegendDot color={colors.textPrimary} label="HIGHEST" />
          <LegendDot color={colors.textSecondary} label="LOWEST" />
          <Text style={styles.unitLabel}>Unit:°F</Text>
        </View>

        <View style={styles.chartWrap}>
          <Svg width={28 + CHART_WIDTH + 20} height={CHART_TOP_PADDING + CHART_HEIGHT + 20}>
            {yTicks.map((tick) => {
              const y =
                CHART_TOP_PADDING + CHART_HEIGHT - ((tick - Y_MIN) / (Y_MAX - Y_MIN)) * CHART_HEIGHT;
              return (
                <React.Fragment key={tick}>
                  <Line
                    x1={28}
                    y1={y}
                    x2={28 + CHART_WIDTH}
                    y2={y}
                    stroke={colors.divider}
                    strokeWidth={1}
                  />
                  <SvgText x={0} y={y + 4} fill={colors.textSecondary} fontSize={11}>
                    {tick}
                  </SvgText>
                </React.Fragment>
              );
            })}
            <Polyline
              points={points
                .split(' ')
                .map((p) => {
                  const [x, y] = p.split(',');
                  return `${Number(x) + 28},${Number(y) + CHART_TOP_PADDING}`;
                })
                .join(' ')}
              fill="none"
              stroke={colors.graphLine}
              strokeWidth={2}
            />
            {X_LABELS.map((label, i) => (
              <SvgText
                key={label}
                x={28 + (i * CHART_WIDTH) / (X_LABELS.length - 1)}
                y={CHART_TOP_PADDING + CHART_HEIGHT + 16}
                fill={colors.textSecondary}
                fontSize={11}
                textAnchor="middle"
              >
                {label}
              </SvgText>
            ))}
          </Svg>
        </View>

        <View style={styles.dateRow}>
          <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
          <View style={styles.datePill}>
            <Text style={styles.dateText}>2026-11-25</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textSecondary} />
          <View style={styles.allPill}>
            <Text style={styles.allText}>All</Text>
          </View>
        </View>

        <View style={styles.probeTabsRow}>
          {[1, 2, 3, 4].map((n) => {
            const active = n === selectedProbe;
            return (
              <TouchableOpacity
                key={n}
                style={[styles.probeTab, active && { backgroundColor: colors.graphLine }]}
                onPress={() => setSelectedProbe(n)}
              >
                <Text
                  style={[
                    styles.probeTabText,
                    { color: active ? colors.background : colors.textSecondary },
                  ]}
                >
                  {n}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDash, { backgroundColor: color }]} />
      <Text style={styles.legendLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  infoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.panel,
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  infoColumn: { alignItems: 'center' },
  infoLabel: { color: colors.textSecondary, fontSize: 12, marginTop: 4 },
  currentTempLabel: { color: colors.textSecondary, fontSize: 12 },
  currentTempRow: { flexDirection: 'row', alignItems: 'flex-start' },
  currentTempValue: { color: colors.textPrimary, fontSize: 24, fontWeight: '700' },
  currentTempUnit: { color: colors.textPrimary, fontSize: 13, marginTop: 4 },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
  legendDash: { width: 14, height: 2, marginRight: 6, borderRadius: 1 },
  legendLabel: { color: colors.textSecondary, fontSize: 12, letterSpacing: 0.5 },
  unitLabel: { color: colors.textSecondary, fontSize: 12, marginLeft: 'auto' },
  chartWrap: { alignItems: 'center', marginVertical: 12 },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  datePill: {
    borderWidth: 1,
    borderColor: colors.divider,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 18,
    marginHorizontal: 8,
  },
  dateText: { color: colors.textPrimary, fontSize: 13 },
  allPill: {
    backgroundColor: colors.panel,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginLeft: 16,
  },
  allText: { color: colors.textSecondary, fontSize: 13 },
  probeTabsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 20 },
  probeTab: {
    flex: 1,
    marginHorizontal: 4,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: colors.panel,
    alignItems: 'center',
  },
  probeTabText: { fontSize: 15, fontWeight: '600' },
});
