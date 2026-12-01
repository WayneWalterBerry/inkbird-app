# Project Plan — Inkbird IBBQ-4T Mobile App

This is the working plan for building an independent cross-platform (iOS + Android) app that reads live probe data from an **Inkbird IBBQ-4T** 4-probe BBQ thermometer, without depending on Inkbird's own app or cloud service for day-to-day monitoring. Background research lives in [docs/](docs); reference screenshots of the official app live in [screen-shots/](screen-shots); the step-by-step credential-extraction workflow is packaged as a Copilot skill at [.github/skills/tuya-device-credentials/SKILL.md](.github/skills/tuya-device-credentials/SKILL.md). For *why* that workflow is necessary (how the Tuya protocol's encryption actually works, and why the key can't just be sniffed off the network), see [docs/tuya-protocol-and-key-extraction.md](docs/tuya-protocol-and-key-extraction.md).

## Goal

A focused, React Native + TypeScript app (iOS and Android from one codebase) that:
- Shows live temperatures for all 4 probes, connectivity status, and battery level.
- Lets the user set a target/alarm temperature per probe and get a local push notification when it's reached.
- Talks to the device **directly over the local Wi-Fi network** wherever possible, rather than always round-tripping through Inkbird's/Tuya's cloud.
- Does not require Inkbird's account system, social "Community" feed, or unrelated device types.

## Hardware notes relevant to the plan

- **Connectivity:** Confirmed Wi-Fi only (2.4GHz, IEEE 802.11b/g/n) — no Bluetooth, per Inkbird's spec sheet and a screenshot of the official app showing an active Wi-Fi icon while connected. See [docs/inkbird-official-app-and-ibbq-4t-research.md](docs/inkbird-official-app-and-ibbq-4t-research.md).
- **USB port is charging-only.** The IBBQ-4T's manual documents the bundled cable solely as a "USB Charging Cable" for its 2000mAh battery (no data/serial function mentioned, no drivers, no PC companion software). **Do not plan on USB as a communication path** — all data access has to go over Wi-Fi, via the Tuya protocol the device actually speaks.
- **Platform:** The device is a rebadged **Tuya** IoT device (confirmed for Inkbird's broader Wi-Fi product line, and empirically for the IBBQ-4T by existing Home Assistant/LocalTuya community projects). A documented Tuya datapoint (DP) map already exists for this exact device (battery, mute, temperature unit, probe connectivity, packed 4-probe temperature payload) — see the research doc.
- **No public Inkbird API.** Any integration must speak Tuya's protocol (local LAN protocol and/or Tuya Cloud API), not something Inkbird-specific.

## Phases

### Phase 0 — Research (done)

- [x] Identify the device and confirm Wi-Fi-only connectivity.
- [x] Research the official INKBIRD app (features, requirements, privacy, reviews).
- [x] Find and document prior community reverse-engineering of the IBBQ-4T's Tuya DP map.
- [x] Confirm the USB port is charging-only, not a data/debug interface.

### Phase 1 — Device credential acquisition (done)

Before any code can talk to the device, we need its **Tuya Device ID and local_key**. There is no way to get these from Inkbird's app UI directly, so this goes through the Tuya IoT Platform — see [.github/skills/tuya-device-credentials/SKILL.md](.github/skills/tuya-device-credentials/SKILL.md) for the full, validated procedure.

- [x] Discover the device on the LAN via passive broadcast scan (`tinytuya scan`).
- [x] Create a Tuya IoT Platform Cloud Project and obtain an Access ID/Access Secret.
- [x] Get the device registered to an app account linked to the Cloud Project, by pairing it directly in the Smart Life app (the key lesson: sharing/inviting an *existing* INKBIRD pairing into another account does **not** make it visible to a Cloud Project — the device must be paired directly inside the app whose account is linked).
- [x] Retrieve the `local_key` via the Tuya Cloud API.
- [x] Store the credentials **outside of source control** — saved locally in `devices.json` (gitignored; see `.gitignore` and the skill's security notes).
- [x] Confirm the device's local IP address and Tuya protocol version — **confirmed: version 3.3** (matches community reports for the IBBQ-4T; no drift observed on this unit).
- [x] Validate the `local_key` end-to-end with a direct, local (non-cloud) `status()` call against the device — succeeded, returned real datapoint values.

### Phase 2 — Protocol validation (in progress)

- [x] Used `tinytuya` (Python) from a dev machine on the same Wi-Fi network to poll the device locally and confirmed we can read status without going through Inkbird's cloud.
- [x] First real local status read observed: `{"1": true, "19": "f", "101": 100000, "102": 15, "104": false, "105": 0, "111": 7}`.
  - DP19 (`f`) and DP104 (`false`, not muted) match the community DP map directly.
  - DP111 (`7`) matches the community map's bitmask meaning ("probe 4 only connected") and cross-checks exactly against an earlier screenshot of the app showing only probe 4 active.
  - DP101 (`100000`) does not match the community map's "raw %" assumption as-is — likely needs a scaling factor (e.g. ÷1000) on this unit's firmware (reported model: **"IBBQ-4T V2.x"**, a hardware/firmware revision not necessarily identical to the devices the community DP map was built from). **Also note:** the physical device's own battery percentage display (as shown in the official INKBIRD app, e.g. the "2%" seen in [screen-shots/01-device-dashboard-4-probes.jpg](screen-shots/01-device-dashboard-4-probes.jpg)) has been observed to be inaccurate/unreliable — this appears to be a device/firmware-level characteristic, not just a DP101 scaling bug on our end. Whatever raw value DP101 decodes to is likely reflecting that same unreliable reading. Don't over-engineer precision here; consider surfacing battery state with appropriate caveats (e.g. a coarse low/charging/ok indicator) rather than presenting the raw percentage as trustworthy ground truth.
  - DP102 (`15`) and DP105 (`0`) are not explained by the current community DP map — meaning unknown, needs further empirical testing.
  - DP1 (`true`) was not in the documented DP map at all — likely a power/switch state, unconfirmed.
  - **DP107 (packed probe temperatures) was absent from this status response** — needs a follow-up call that explicitly requests/subscribes to DP107, since a plain `status()` call doesn't appear to include it by default on this firmware.
- [ ] Re-validate DP19/101/102/104/105/107/111 against further controlled tests (e.g. unplug/replug each probe one at a time, change settings in the app) to nail down exact meanings for this specific "V2.x" hardware revision.
- [ ] Decide if DP1 carries anything we need.

### Phase 3 — App architecture (decided: React Native + TypeScript, cross-platform)

**Stack decision:** React Native with TypeScript, targeting both iOS and Android from one codebase via Expo.

**Data source decision (revised):** Use the **Tuya Cloud API directly** from the app (plain signed HTTPS `fetch` calls), not the local TCP protocol. This was a deliberate pivot from the original plan to port `tuyapi`'s local-protocol crypto onto React Native socket libraries — see [docs/tuya-protocol-and-key-extraction.md](docs/tuya-protocol-and-key-extraction.md) for why the Cloud API turned out to be sufficient (the `/v2.0/cloud/thing/{id}/shadow/properties` endpoint exposes every DP, including the custom ones) and for the security trade-off this implies (Access Secret ships inside the app bundle — acceptable for personal use, not for distributing this app to anyone else).

**Native runtime decision:** Build and test using a **native development build in the Android Emulator** (`npx expo run:android`), not Expo Go and not the web preview. Both alternatives were tried and rejected this session:
- Web preview (`expo start --web`) is useful for pure layout/UI iteration, but real device/network behavior doesn't transfer — confirmed concretely when the browser blocked our Tuya Cloud API calls with a CORS error that **does not occur on a real phone OS** (CORS is a browser-only mechanism).
- Expo Go (scan a QR code with a personal phone) now requires being logged into a free Expo account due to an anti-abuse restriction added in recent Expo Go versions — unnecessary friction for a local personal project, and not how native app development normally works. Since the Cloud API approach needs no custom native modules, a plain native dev build is just as easy and has none of this friction.

- [x] Scaffold the Expo + TypeScript project — created under [app/](app) (Expo Router, `src/app` for routes, `src/components`, `src/theme`, `src/types`).
- [x] Built the device dashboard screen ([src/app/index.tsx](app/src/app/index.tsx), [DeviceHeader](app/src/components/DeviceHeader.tsx), [ProbeCard](app/src/components/ProbeCard.tsx), [BatteryIcon](app/src/components/BatteryIcon.tsx)) matching [screen-shots/01-device-dashboard-4-probes.jpg](screen-shots/01-device-dashboard-4-probes.jpg) — visually verified via browser screenshot during the UI-only phase.
- [x] Wired up navigation from the dashboard's 3 action buttons (graph/timer/preset icons) to 3 new routed screens, disabled (non-pressable) on disconnected probes — verified by clicking through all 3 in the browser.
- [x] Built the 3 destination screens with mock data, each visually verified against its reference screenshot: [preset.tsx](app/src/app/preset.tsx) (food/doneness/target temperature, [screen-shots/07-preset-food-doneness.jpg](screen-shots/07-preset-food-doneness.jpg)), [timer.tsx](app/src/app/timer.tsx) ([screen-shots/08-timer-set.jpg](screen-shots/08-timer-set.jpg)), [graph.tsx](app/src/app/graph.tsx) (SVG line chart via `react-native-svg`, [screen-shots/06-history-graph.jpg](screen-shots/06-history-graph.jpg)).
  - Known simplifications to revisit later: the Timer screen's H/M/S values are static (not yet a real scrollable wheel picker); the Preset screen's circular dial is a decorative placeholder (not yet draggable); the Graph screen uses a hardcoded mock data series (no historical storage exists yet).
- [x] Built the real-data layer: [src/services/tuyaCloud.ts](app/src/services/tuyaCloud.ts) (signed Cloud API client, using `crypto-js` since Node's `crypto` isn't available in RN), [src/services/deviceStatus.ts](app/src/services/deviceStatus.ts) (decodes DP107/DP111/etc. into the app's device model), [src/hooks/useDeviceStatus.ts](app/src/hooks/useDeviceStatus.ts) (polls every 5s). Dashboard screen now renders this real data with loading/error states instead of mock data.
  - Credentials live in `app/src/config/tuyaCredentials.ts` (gitignored — never commit; see `tuyaCredentials.example.ts` for the shape).
  - **Validated against the real device from plain Node first** (bypassing RN entirely) to confirm the signing algorithm and decoding before wiring into the app — confirmed DP107 decodes correctly (probe 4 read 63.6°F live, probes 1–3 correctly showed the "disconnected" sentinel).
- [x] Installed Android Studio (via `winget install --id Google.AndroidStudio`) — installation completed successfully.
- [ ] **Next step when resuming:** open Android Studio once to run its first-launch setup wizard (installs the Android SDK, platform tools, and a default emulator image — not yet done), create/start an Android Virtual Device (AVD), then run `npx expo run:android` from [app/](app) to build and launch our own compiled app directly in the emulator (real native runtime, no CORS, no Expo Go account).
- [ ] Define the app's internal device model more fully: per-probe target/alarm, mute control wiring, preset selection persistence (currently read-only display of live temps/connectivity/battery only).
- [ ] Local notifications for target-temperature alerts — no server/push infrastructure required since everything is local.
- [ ] Background/refresh strategy: decide polling interval and how to handle the app being backgrounded (mobile OS background execution limits are tight for a non-VoIP, non-location app — likely need a background-refresh + notification-on-foreground-poll strategy, or a companion local network server approach; **flag as an open risk**, see below).
- [ ] Phone platform/distribution decisions (Apple Developer account vs. free Apple ID, physical iPhone/Android testing, App Store vs. sideload) — **deferred**; not needed until the app works in the local Android emulator.

### Phase 4 — Hardening & fallback

- [ ] Add a Tuya Cloud API fallback path (used only if local polling fails/the phone isn't on the same LAN, e.g., monitoring remotely) using the Device ID/local credentials from the Tuya IoT Platform project created in Phase 1.
- [ ] Handle local_key invalidation (e.g., device gets re-paired/factory reset) gracefully, with clear in-app guidance to re-run the credential extraction skill.
- [ ] Basic settings: Fahrenheit/Celsius toggle, mute toggle, per-probe naming/color (matching the physical color-coded probes).

### Phase 5 — Polish & personal distribution

- [ ] TestFlight or local Xcode install for personal use (no App Store distribution planned, since this talks to proprietary hardware via a reverse-engineered protocol).
- [ ] Write a short usage README once the app exists (separate from this plan).

## Secrets handling

- Tuya **Access ID/Secret** (Tuya IoT Platform project credentials) and this device's **Device ID/local_key** are sensitive and must never be committed to this repository.
- Add a `.gitignore` entry for local credential files (e.g., `devices.json`, `tuya-raw.json`, `*.env`) as soon as Phase 1 produces them.
- The iOS app itself should store the local_key in the iOS Keychain, not in plist/UserDefaults.

## Known risks / open questions

- **Protocol version drift:** Inkbird has shipped different Tuya protocol revisions across firmware batches for other devices (e.g., 3.1 vs. 3.3 for the ITC-308 in earlier research); must verify version empirically for this unit rather than assuming 3.3.
- **DP map accuracy:** The DP map in the research doc comes from other users' IBBQ-4T units/firmware — needs re-validation against our specific device before the app depends on it.
- **iOS background execution limits:** A fully local, no-push-server architecture may struggle to notify the user promptly while the app is backgrounded for a long cook. Needs a concrete design decision in Phase 3 (e.g., keep app foregrounded during cooks, use `BGAppRefreshTask`, or accept a cloud-relay + push-notification path as the "while backgrounded" fallback).
- **local_key rotation:** Re-pairing the device (factory reset, firmware update, Wi-Fi network change) likely invalidates the local_key, requiring the credential-extraction workflow to be repeated.

## Status tracking

See the checkboxes above — this file is the single source of truth for plan progress and should be updated as phases complete.
