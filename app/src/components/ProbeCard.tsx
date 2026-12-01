import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../theme/colors';

export type ProbeCardProps = {
  /** Probe number badge, e.g. 1-4 */
  probeNumber: number;
  /** Whether a physical probe is plugged into this port */
  connected: boolean;
  /** Current temperature reading; ignored when `connected` is false */
  temperature?: number;
  /** Display unit for the temperature, defaults to 'F' */
  unit?: 'F' | 'C';
  /** Preset/doneness label shown above the temperature, e.g. "No Preset" */
  presetLabel?: string;
  /** Countdown timer text, e.g. "00:00:00" */
  timerLabel?: string;
  /** Timer progress, 0-1, used to fill the progress bar */
  timerProgress?: number;
  /** Navigate to the history graph screen (bar-chart icon) */
  onPressGraph?: () => void;
  /** Navigate to the timer screen (alarm-clock icon) */
  onPressTimer?: () => void;
  /** Navigate to the preset/target-temperature screen (thermometer icon) */
  onPressPreset?: () => void;
};

/**
 * One probe's card on the device dashboard — mirrors the layout of
 * /screen-shots/01-device-dashboard-4-probes.jpg: a preset/calibration icon
 * column on the left, instant temperature + timer in the middle, a
 * target-temperature icon column on the right, and a row of 3 action
 * buttons (graph, timer, calibration) along the bottom.
 */
export function ProbeCard({
  probeNumber,
  connected,
  temperature,
  unit = 'F',
  presetLabel = 'No Preset',
  timerLabel = '00:00:00',
  timerProgress = 0,
  onPressGraph,
  onPressTimer,
  onPressPreset,
}: ProbeCardProps) {
  const iconColor = connected ? colors.textSecondary : colors.textDim;
  const actionColor = connected ? colors.accent : colors.accentDim;
  const badgeTextColor = connected ? colors.badgeActiveText : colors.badgeInactiveText;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.sideColumn}>
          <MaterialCommunityIcons name="brush" size={28} color={iconColor} />
          <Text style={[styles.smallLabel, { color: iconColor }]}>No settings</Text>
        </View>

        <View style={styles.centerColumn}>
          {connected ? (
            <>
              <Text style={styles.presetLabel}>{presetLabel}</Text>
              <View style={styles.tempRow}>
                <Text style={styles.tempValue}>{temperature ?? '--'}</Text>
                <Text style={styles.tempUnit}>°{unit}</Text>
              </View>
            </>
          ) : (
            <>
              <View style={styles.noProbeIcon}>
                <View style={styles.noProbeLine} />
              </View>
              <Text style={styles.noConnectionLabel}>No connection probe</Text>
            </>
          )}
        </View>

        <View style={styles.sideColumn}>
          <Ionicons name="thermometer-outline" size={28} color={iconColor} />
          <Text style={[styles.smallLabel, { color: iconColor }]}>No settings</Text>
        </View>
      </View>

      <View style={styles.timerRow}>
        <View
          style={[
            styles.badge,
            { backgroundColor: connected ? colors.badgeBackground : colors.badgeBackground },
          ]}
        >
          <Text style={[styles.badgeText, { color: badgeTextColor }]}>{probeNumber}</Text>
        </View>

        <View style={styles.progressColumn}>
          <View
            style={[
              styles.progressBar,
              { borderColor: connected ? colors.progressBorder : colors.progressBorderDim },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.max(0, Math.min(1, timerProgress)) * 100}%`,
                  backgroundColor: connected ? colors.progressBorder : colors.progressBorderDim,
                },
              ]}
            />
          </View>
          <Text style={[styles.timerLabel, { color: iconColor }]}>{timerLabel}</Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <ActionButton
          icon={<MaterialCommunityIcons name="poll" size={20} color={actionColor} />}
          color={actionColor}
          disabled={!connected}
          onPress={onPressGraph}
        />
        <ActionButton
          icon={<Ionicons name="alarm-outline" size={20} color={actionColor} />}
          color={actionColor}
          disabled={!connected}
          onPress={onPressTimer}
        />
        <ActionButton
          icon={<MaterialCommunityIcons name="thermometer" size={20} color={actionColor} />}
          color={actionColor}
          disabled={!connected}
          onPress={onPressPreset}
        />
      </View>
    </View>
  );
}

function ActionButton({
  icon,
  color,
  disabled,
  onPress,
}: {
  icon: React.ReactNode;
  color: string;
  disabled?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.actionButton,
        { borderColor: color, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 12,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  sideColumn: {
    alignItems: 'center',
    width: 70,
  },
  smallLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  centerColumn: {
    flex: 1,
    alignItems: 'center',
  },
  presetLabel: {
    color: colors.textSecondary,
    fontSize: 16,
    marginBottom: 4,
  },
  tempRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  tempValue: {
    color: colors.accent,
    fontSize: 44,
    fontWeight: '700',
    lineHeight: 50,
  },
  tempUnit: {
    color: colors.accent,
    fontSize: 18,
    marginTop: 4,
  },
  noProbeIcon: {
    height: 44,
    justifyContent: 'center',
  },
  noProbeLine: {
    width: 90,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.textDim,
    transform: [{ rotate: '-8deg' }],
  },
  noConnectionLabel: {
    color: colors.textSecondary,
    fontSize: 15,
    marginTop: 4,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingHorizontal: 4,
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  badgeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  progressColumn: {
    flex: 1,
  },
  progressBar: {
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  progressFill: {
    height: '100%',
    borderRadius: 9,
  },
  timerLabel: {
    fontSize: 13,
    marginTop: 6,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    flex: 1,
    height: 40,
    marginHorizontal: 4,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
