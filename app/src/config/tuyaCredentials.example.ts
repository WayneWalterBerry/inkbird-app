/**
 * Tuya Cloud API credentials — copy this file to `tuyaCredentials.ts` (gitignored)
 * and fill in real values. See .github/skills/tuya-device-credentials/SKILL.md
 * for how to obtain the Access ID/Secret and Device ID.
 *
 * SECURITY NOTE: embedding these directly in the app bundle is a deliberate,
 * temporary simplification for personal prototyping (see PLAN.md "Known
 * risks" — hardening deferred). Do not ship this app to anyone else, or to
 * an app store, without moving the Access Secret server-side first.
 */
export const tuyaCredentials = {
  accessId: 'YOUR_ACCESS_ID',
  accessSecret: 'YOUR_ACCESS_SECRET',
  /** Base URL matching your Tuya Cloud Project's Data Center, e.g. US = https://openapi.tuyaus.com */
  baseUrl: 'https://openapi.tuyaus.com',
  deviceId: 'YOUR_DEVICE_ID',
} as const;
