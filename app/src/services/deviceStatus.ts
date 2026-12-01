import base64js from 'base64-js';
import type { TuyaDeviceProperty } from './tuyaCloud';
import type { Probe, TemperatureUnit } from '../types/probe';

/**
 * Known Tuya datapoint (DP) IDs for the IBBQ-4T, confirmed via the Cloud
 * "shadow/properties" endpoint (each comes back with a Tuya-assigned
 * `code` name) and cross-checked against the local protocol. See
 * docs/inkbird-official-app-and-ibbq-4t-research.md and
 * docs/tuya-protocol-and-key-extraction.md for how these were derived.
 */
const DP = {
  SWITCH: 1,
  TEMP_UNIT: 19,
  BATTERY_PERCENTAGE: 101,
  MUTE: 104,
  PACKED_TEMPERATURES: 107,
  PROBE_FAULT_BITMASK: 111,
} as const;

export type DeviceState = {
  online: boolean;
  tempUnit: TemperatureUnit;
  batteryPercent: number;
  muted: boolean;
  probes: Probe[];
};

function findProperty(properties: TuyaDeviceProperty[], dpId: number): TuyaDeviceProperty | undefined {
  return properties.find((p) => p.dp_id === dpId);
}

/**
 * Decodes DP107 ("Temperature_1_2_3_4"): a base64 blob containing one
 * signed little-endian 16-bit integer per probe (4-byte stride), ÷100 for
 * the displayed temperature. A raw value of -10 (-0.1 after scaling) means
 * no probe is connected on that channel.
 */
function decodePackedTemperatures(base64Value: string): (number | null)[] {
  const bytes = base64js.toByteArray(base64Value);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const temps: (number | null)[] = [];
  for (let probeIndex = 0; probeIndex < 4; probeIndex++) {
    const raw = view.getInt16(probeIndex * 4, true /* little-endian */);
    const value = raw / 100;
    temps.push(value === -0.1 ? null : value);
  }
  return temps;
}

/**
 * Decodes DP111 ("Probe_Fault"): an active-low bitmask over the low 4 bits
 * (bit = 0 means that probe is connected). See docs/tuya-protocol-and-key-extraction.md.
 */
function decodeProbeConnected(bitmask: number): boolean[] {
  const connected: boolean[] = [];
  for (let probeIndex = 0; probeIndex < 4; probeIndex++) {
    connected.push(((bitmask >> probeIndex) & 1) === 0);
  }
  return connected;
}

/**
 * Maps the raw Tuya Cloud properties array into this app's internal device
 * model. Battery is divided by 1000 based on empirical observation (DP101
 * read `100000` right after a full charge) — see PLAN.md's Phase 2 notes
 * for the caveat that the device's own battery reporting may be unreliable
 * regardless of scaling.
 */
export function mapPropertiesToDeviceState(properties: TuyaDeviceProperty[]): DeviceState {
  const tempUnitProp = findProperty(properties, DP.TEMP_UNIT);
  const batteryProp = findProperty(properties, DP.BATTERY_PERCENTAGE);
  const muteProp = findProperty(properties, DP.MUTE);
  const packedTempsProp = findProperty(properties, DP.PACKED_TEMPERATURES);
  const probeFaultProp = findProperty(properties, DP.PROBE_FAULT_BITMASK);

  const tempUnit: TemperatureUnit = tempUnitProp?.value === 'c' ? 'C' : 'F';
  const batteryPercent = Math.round(Number(batteryProp?.value ?? 0) / 1000);
  const muted = Boolean(muteProp?.value);

  const temps =
    typeof packedTempsProp?.value === 'string'
      ? decodePackedTemperatures(packedTempsProp.value)
      : [null, null, null, null];
  const connected =
    typeof probeFaultProp?.value === 'number'
      ? decodeProbeConnected(probeFaultProp.value)
      : [false, false, false, false];

  const probes: Probe[] = [1, 2, 3, 4].map((probeNumber) => ({
    probeNumber,
    connected: connected[probeNumber - 1],
    temperature: temps[probeNumber - 1] ?? undefined,
  }));

  return {
    online: true,
    tempUnit,
    batteryPercent,
    muted,
    probes,
  };
}
