import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';

type BatteryIconProps = {
  percent: number;
  color?: string;
  width?: number;
  height?: number;
};

/**
 * Simple battery glyph (body + nub) with a fill proportional to `percent`,
 * matching the battery indicator in the device header
 * (see /screen-shots/01-device-dashboard-4-probes.jpg).
 */
export function BatteryIcon({
  percent,
  color = colors.textPrimary,
  width = 24,
  height = 12,
}: BatteryIconProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const nubWidth = 2;
  const nubHeight = height * 0.5;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <View
        style={[
          styles.body,
          { width, height, borderColor: color },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: color,
            },
          ]}
        />
      </View>
      <View
        style={[
          styles.nub,
          { width: nubWidth, height: nubHeight, backgroundColor: color },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    borderWidth: 1.5,
    borderRadius: 3,
    padding: 1.5,
    justifyContent: 'center',
  },
  fill: {
    height: '100%',
    borderRadius: 1,
  },
  nub: {
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
});
