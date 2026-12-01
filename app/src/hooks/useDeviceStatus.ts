import { useCallback, useEffect, useRef, useState } from 'react';
import { getDeviceProperties } from '../services/tuyaCloud';
import { mapPropertiesToDeviceState, type DeviceState } from '../services/deviceStatus';

const POLL_INTERVAL_MS = 5000;

export type UseDeviceStatusResult = {
  deviceState: DeviceState | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
};

/**
 * Polls the Tuya Cloud API for this device's current status on an interval,
 * decoding it into the app's internal device model. See
 * src/services/tuyaCloud.ts and src/services/deviceStatus.ts.
 */
export function useDeviceStatus(): UseDeviceStatusResult {
  const [deviceState, setDeviceState] = useState<DeviceState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetchStatus = useCallback(async () => {
    try {
      const properties = await getDeviceProperties();
      if (!mountedRef.current) return;
      setDeviceState(mapPropertiesToDeviceState(properties));
      setError(null);
    } catch (e) {
      if (!mountedRef.current) return;
      setError(e instanceof Error ? e.message : 'Failed to fetch device status');
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    // fetchStatus is async and only calls setState after an awaited network
    // call resolves (guarded by mountedRef) — not a synchronous cascading
    // update, but the lint rule can't distinguish that statically.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStatus();
    const interval = setInterval(fetchStatus, POLL_INTERVAL_MS);
    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, [fetchStatus]);

  return { deviceState, loading, error, refresh: fetchStatus };
}
