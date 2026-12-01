import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { BatteryIcon } from './BatteryIcon';

export type DeviceHeaderProps = {
  deviceName: string;
  connected: boolean;
  batteryPercent: number;
  onSettingsPress?: () => void;
};

/**
 * The device info panel directly under the navigation bar — device name,
 * connection status (link icon + "CONNECTED"/"DISCONNECTED"), battery
 * percentage, and a settings gear button.
 * See /screen-shots/01-device-dashboard-4-probes.jpg.
 */
export function DeviceHeader({
  deviceName,
  connected,
  batteryPercent,
  onSettingsPress,
}: DeviceHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.deviceName}>{deviceName}</Text>
        <View style={styles.statusRow}>
          <Ionicons
            name="link"
            size={14}
            color={colors.textSecondary}
            style={styles.linkIcon}
          />
          <Text style={styles.statusText}>
            {connected ? 'CONNECTED' : 'DISCONNECTED'}
          </Text>
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.batteryColumn}>
          <BatteryIcon percent={batteryPercent} />
          <Text style={styles.batteryText}>{batteryPercent}%</Text>
        </View>

        <TouchableOpacity
          onPress={onSettingsPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="settings-outline" size={26} color={colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    backgroundColor: colors.panel,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 20,
  },
  left: {
    flexShrink: 1,
  },
  deviceName: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkIcon: {
    marginRight: 6,
  },
  statusText: {
    color: colors.textSecondary,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryColumn: {
    alignItems: 'center',
    marginRight: 20,
  },
  batteryText: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
});
