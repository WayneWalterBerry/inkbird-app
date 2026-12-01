import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { colors } from '../theme/colors';
import { DeviceHeader } from '../components/DeviceHeader';
import { ProbeCard } from '../components/ProbeCard';
import { useDeviceStatus } from '../hooks/useDeviceStatus';

export default function DeviceDashboardScreen() {
  const router = useRouter();
  const { deviceState, loading, error, refresh } = useDeviceStatus();

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'IBBQ-4T',
          headerRight: () => <Text style={styles.headerRightText}>More</Text>,
        }}
      />

      {loading && !deviceState && (
        <View style={styles.centerFill}>
          <ActivityIndicator color={colors.accent} size="large" />
        </View>
      )}

      {error && !deviceState && (
        <View style={styles.centerFill}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={refresh}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {deviceState && (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <DeviceHeader
            deviceName="IBBQ-4T"
            connected={deviceState.online}
            batteryPercent={deviceState.batteryPercent}
          />
          {error && (
            <Text style={styles.staleBanner}>
              Showing last known data — refresh failed: {error}
            </Text>
          )}

          <View style={styles.cardsContainer}>
            {deviceState.probes.map((probe) => (
              <ProbeCard
                key={probe.probeNumber}
                probeNumber={probe.probeNumber}
                connected={probe.connected}
                temperature={probe.temperature}
                unit={deviceState.tempUnit}
                presetLabel={probe.presetLabel}
                timerLabel={probe.timerLabel}
                timerProgress={probe.timerProgress}
                onPressGraph={() =>
                  router.push({ pathname: '/graph', params: { probeNumber: probe.probeNumber } })
                }
                onPressTimer={() =>
                  router.push({ pathname: '/timer', params: { probeNumber: probe.probeNumber } })
                }
                onPressPreset={() =>
                  router.push({ pathname: '/preset', params: { probeNumber: probe.probeNumber } })
                }
              />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingTop: 12,
    paddingBottom: 24,
  },
  cardsContainer: {
    marginTop: 12,
  },
  headerRightText: {
    color: colors.textPrimary,
    fontSize: 16,
    marginRight: 4,
  },
  centerFill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: colors.accent,
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  retryButtonText: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  staleBanner: {
    color: colors.accent,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
});
