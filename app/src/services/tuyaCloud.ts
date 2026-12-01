import CryptoJS from 'crypto-js';
import { tuyaCredentials } from '../config/tuyaCredentials';

/**
 * Minimal Tuya Cloud API client implementing Tuya's "Signature Algorithm V2"
 * (HMAC-SHA256), per https://developer.tuya.com/en/docs/iot/new-singnature.
 * Uses `crypto-js` (pure JS) instead of Node's `crypto` module, since the
 * latter isn't available in React Native's JS runtime.
 *
 * SECURITY NOTE: the Access Secret lives in this app bundle for now — see
 * tuyaCredentials.ts for why, and PLAN.md's "Known risks" for the deferred
 * hardening plan.
 */

type TuyaResponse<T> = {
  success: boolean;
  result: T;
  msg?: string;
  code?: number;
};

let cachedToken: { accessToken: string; expiresAt: number } | null = null;

function sha256Hex(message: string): string {
  return CryptoJS.SHA256(message).toString(CryptoJS.enc.Hex);
}

function hmacSha256Hex(message: string, secret: string): string {
  return CryptoJS.HmacSHA256(message, secret).toString(CryptoJS.enc.Hex).toUpperCase();
}

function buildStringToSign(method: string, url: string, body = ''): string {
  const contentSha256 = sha256Hex(body);
  // No custom "Signature-Headers" used, so that segment is empty.
  return `${method}\n${contentSha256}\n\n${url}`;
}

async function requestToken(): Promise<string> {
  const t = Date.now().toString();
  const url = '/v1.0/token?grant_type=1';
  const str = tuyaCredentials.accessId + t + buildStringToSign('GET', url);
  const sign = hmacSha256Hex(str, tuyaCredentials.accessSecret);

  const res = await fetch(tuyaCredentials.baseUrl + url, {
    method: 'GET',
    headers: {
      client_id: tuyaCredentials.accessId,
      sign,
      sign_method: 'HMAC-SHA256',
      t,
    },
  });
  const json = (await res.json()) as TuyaResponse<{ access_token: string; expire_time: number }>;
  if (!json.success) {
    throw new Error(`Tuya token request failed: ${json.msg ?? 'unknown error'}`);
  }
  return json.result.access_token;
}

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 5000) {
    return cachedToken.accessToken;
  }
  const accessToken = await requestToken();
  // Tuya tokens are typically valid for ~2 hours; re-fetch a bit early to be safe.
  cachedToken = { accessToken, expiresAt: Date.now() + 110 * 60 * 1000 };
  return accessToken;
}

async function callApi<T>(path: string): Promise<T> {
  const accessToken = await getAccessToken();
  const t = Date.now().toString();
  const str =
    tuyaCredentials.accessId + accessToken + t + buildStringToSign('GET', path);
  const sign = hmacSha256Hex(str, tuyaCredentials.accessSecret);

  const res = await fetch(tuyaCredentials.baseUrl + path, {
    method: 'GET',
    headers: {
      client_id: tuyaCredentials.accessId,
      access_token: accessToken,
      sign,
      sign_method: 'HMAC-SHA256',
      t,
    },
  });
  const json = (await res.json()) as TuyaResponse<T>;
  if (!json.success) {
    throw new Error(`Tuya API request failed: ${json.msg ?? 'unknown error'}`);
  }
  return json.result;
}

export type TuyaDeviceProperty = {
  code: string;
  dp_id: number;
  type: string;
  value?: unknown;
  time: number;
};

/**
 * Fetches every datapoint for the device, including custom/private numeric
 * DPs (battery, probe temperatures, probe connectivity) that the simpler
 * `/v1.0/devices/{id}/status` endpoint does NOT expose — confirmed
 * empirically; see docs/tuya-protocol-and-key-extraction.md.
 */
export async function getDeviceProperties(): Promise<TuyaDeviceProperty[]> {
  const result = await callApi<{ properties: TuyaDeviceProperty[] }>(
    `/v2.0/cloud/thing/${tuyaCredentials.deviceId}/shadow/properties`
  );
  return result.properties;
}
