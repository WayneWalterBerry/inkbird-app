export type Probe = {
  probeNumber: number;
  connected: boolean;
  temperature?: number;
  presetLabel?: string;
  timerLabel?: string;
  timerProgress?: number;
};

export type TemperatureUnit = 'F' | 'C';
