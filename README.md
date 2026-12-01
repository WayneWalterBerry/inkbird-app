# inkbird-app

An independent cross-platform app (iOS + Android) for reading live data from an **Inkbird IBBQ-4T** 4-probe BBQ/grill thermometer, without relying on Inkbird's own mobile app or cloud service.

> **Status:** Research complete, credential extraction working, app build starting — see [Project status](#project-status) below.

## Why

The official [INKBIRD app](https://www.inkbird.com/pages/app) manages Inkbird's entire product catalog (controllers, thermometers, sous vide cookers, hygrometers, etc.) behind one "smart home" umbrella, requires a cloud account, and has a mixed reputation (fiddly temperature-entry UI, occasional "lost device" bugs — see [docs/inkbird-official-app-and-ibbq-4t-research.md](docs/inkbird-official-app-and-ibbq-4t-research.md)). This project aims to build a focused client dedicated to the IBBQ-4T's actual use case: watching 4 probe temperatures during a cook and getting alerted when a target is hit — ideally **entirely on the local network**, without a dependency on Inkbird's or Tuya's cloud.

## The device

- **Model:** Inkbird **IBBQ-4T** — wireless grill/BBQ thermometer with 4 swappable probes.
- **Connectivity:** **2.4GHz Wi-Fi only** (IEEE 802.11b/g/n) — confirmed both by Inkbird's own spec sheet and by a screenshot of the official app on this exact unit, which shows an active Wi-Fi icon (no Bluetooth) in the iOS status bar while connected. (Some retail listings describe a "Bluetooth & WiFi dual-mode" IBBQ-4T; our specific unit is Wi-Fi only — see the research doc for details.)
- **Platform:** Like other Inkbird Wi-Fi devices, the IBBQ-4T runs on the **Tuya IoT platform** under the hood, rather than a proprietary Inkbird protocol. This means community Tuya tooling (e.g., [LocalTuya](https://github.com/rospogrigio/localtuya) for Home Assistant) already has a working, documented map of the device's data — see below.

## Docs

| Document | What it covers |
|---|---|
| [docs/inkbird-wifi-local-capture-reddit-findings.md](docs/inkbird-wifi-local-capture-reddit-findings.md) | Findings from a 2020 Reddit thread where a homebrewer reverse-engineered an Inkbird ITC-308 WiFi controller — first evidence that Inkbird's Wi-Fi devices are rebadged Tuya devices, and the general approach (device ID/local key extraction, protocol version blockers, etc.). |
| [docs/inkbird-official-app-and-ibbq-4t-research.md](docs/inkbird-official-app-and-ibbq-4t-research.md) | Research into the official INKBIRD app (features, platform requirements, privacy disclosures, reviews) and IBBQ-4T-specific findings: confirmed Tuya datapoint (DP) map for battery, mute, temperature unit, probe connectivity, and the packed 4-probe temperature payload — sourced from existing open-source Home Assistant/LocalTuya integrations built for this exact device, plus a firsthand screenshot of the official app's UI for this unit. |
| [docs/ibbq-4t-official-manual.md](docs/ibbq-4t-official-manual.md) | Full transcription of Inkbird's official IBBQ-4T product manual (specs, setup, FAQ, warnings) — confirms the USB port is charging-only. |
| [docs/tuya-protocol-and-key-extraction.md](docs/tuya-protocol-and-key-extraction.md) | How the Tuya local protocol actually works on the wire (broadcast discovery vs. encrypted TCP control), why `local_key` can't be sniffed off the network, and the validated procedure for obtaining it via the Tuya IoT Platform. |

## Known Tuya datapoint (DP) map for the IBBQ-4T

Reverse-engineered by the Home Assistant/LocalTuya community (see research doc for sources and full decoding details):

| DP | Meaning |
|---:|---|
| 19 | Temperature unit (`f` / `c`) |
| 101 | Battery level (%) |
| 104 | Mute |
| 107 | Packed raw temperatures for all 4 probes (base64; 16-bit signed little-endian per probe, ÷100, 4-byte stride) |
| 111 | Probe connectivity bitmask (active-low: `0` bit = connected) |

## Planned architecture

1. **Pairing / credential acquisition:** Obtain the device's Tuya Device ID and local key via a linked Tuya IoT Platform developer account, since Inkbird does not expose a public API of its own. **Done** — see [.github/skills/tuya-device-credentials/SKILL.md](.github/skills/tuya-device-credentials/SKILL.md).
2. **Stack:** **React Native + TypeScript** (Expo), targeting iOS and Android from one codebase.
3. **Data source:** The **Tuya Cloud API** (`/v2.0/cloud/thing/{id}/shadow/properties`), called directly from the app with signed HTTPS requests — not the local TCP protocol. See [docs/tuya-protocol-and-key-extraction.md](docs/tuya-protocol-and-key-extraction.md) for why the cloud endpoint turned out to be sufficient and which endpoint actually exposes the full DP set.
4. **App:** Decodes the DP map above into 4 live probe readings, connectivity status, battery level, and configurable temperature alerts (local notifications), without Inkbird's account/cloud/social features. UI modeled on the reference screenshots in [screen-shots/](screen-shots). Implemented so far: the device dashboard and the preset/timer/graph sub-screens, all reading live data.
5. **Native runtime:** A native development build (`npx expo run:android`), not Expo Go and not the web preview — see PLAN.md for why both of those were tried and rejected.

## Project status

- [x] Identify target device and confirm its connectivity type (Wi-Fi only).
- [x] Research the official app and prior community reverse-engineering of this device family.
- [x] Discover the device on the local network and confirm its Tuya protocol version.
- [x] Extract this unit's Tuya credentials and validate them — see [.github/skills/tuya-device-credentials/SKILL.md](.github/skills/tuya-device-credentials/SKILL.md). Credentials are stored locally (gitignored), never committed.
- [x] Build the app's UI (dashboard + preset/timer/graph screens) matching the reference screenshots.
- [x] Wire the dashboard up to real, live device data via the Tuya Cloud API.
- [ ] Set up the Android Emulator and run the app there as a native build (Android Studio installed; emulator/AVD setup still pending).
- [ ] Fully validate the DP map above against this unit/firmware revision — see the more complete, officially-named DP list in [docs/tuya-protocol-and-key-extraction.md](docs/tuya-protocol-and-key-extraction.md).
- [ ] Wire the preset/timer/graph screens to real data (currently still mock data) and add write support (sending commands back to the device).

See [PLAN.md](PLAN.md) — the single source of truth for progress, running notes, and next steps.

## Disclaimer

This is an independent, community research project. It is **not affiliated with, endorsed by, or supported by Shenzhen Inkbird Technology Co., Ltd. or Tuya Inc.** All product names and trademarks belong to their respective owners. Use at your own risk, and always keep a reliable backup method of monitoring food safety temperatures.

## License

[MIT](LICENSE)
