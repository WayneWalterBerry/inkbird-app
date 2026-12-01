# Research: Official INKBIRD App & the IBBQ-4T Device

This document captures research into INKBIRD's official mobile app and the specific device we're targeting — the **Inkbird IBBQ-4T** 4-probe BBQ/grill thermometer — to inform the design of our own iPhone app.

## 1. The device: Inkbird IBBQ-4T

| Spec | Value |
|---|---|
| Product name | INKBIRD Wireless Grill/BBQ Thermometer, 4 Probes |
| Model | **IBBQ-4T** |
| Wireless connection | **2.4GHz Wi-Fi only** (IEEE 802.11b/g/n) — per Inkbird's own EU spec sheet, the IBBQ-4T's "Bluetooth Range" column is blank/`/`, while sibling models such as the **IBBQ-4BW** explicitly list a ~150 ft / 46 m Bluetooth range. |
| Probes | 4 colored, swappable meat/ambient probes |
| Measurement range | 32°F–572°F (0°C–300°C) short-term; 32°F–482°F (0°C–250°C) continuous monitoring |
| Accuracy | ±1°C / ±1.8°F |
| Calibration | ±12°F / ±7°C adjustable in-app |
| Alerts | High/low temperature alarms; alerts on phone, Apple Watch, and from the device itself |
| Other features | Built-in cook timer, temperature history graph (exportable from the app), rechargeable battery |
| Multi-user | One phone can pair with multiple IBBQ-4T units; multiple people can monitor/control the same unit simultaneously |

> ⚠️ **Note on connectivity ambiguity:** Some third-party retail listings (e.g., Walmart) describe an "IBBQ-4T" as "Bluetooth & WiFi dual-mode." This conflicts with Inkbird's own EU product spec sheet, which lists the IBBQ-4T as Wi-Fi only and reserves Bluetooth for the IBBQ-4BW variant. Inkbird appears to reuse/overload model names across hardware revisions and regions, so **the safest way to confirm which radios your exact unit uses is to check it directly** — e.g., scan for nearby Wi-Fi access points your phone can join during device setup, and separately check for a Bluetooth pairing prompt/BLE advertisement using a BLE scanner app (such as "LightBlue" or "nRF Connect"). If the IBBQ-4T only shows up as a Wi-Fi access point/joins your home Wi-Fi during setup and never prompts for Bluetooth pairing, it's Wi-Fi only.

## 2. The official INKBIRD app

- **Marketing page:** [APP – INKBIRD](https://www.inkbird.com/pages/app)
- **App Store listing:** [INKBIRD on the App Store](https://apps.apple.com/us/app/inkbird/id1589369968) (iOS app ID `1589369968`)
- **Developer / seller:** Shenzhen Inkbird Technology Co., Ltd.
- **Purpose (per Inkbird):** a single umbrella app used to "remotely control and monitor INKBIRD smart controllers, food thermometers, smart sensors and sous vide cookers" — it's not an app dedicated to one device, it manages Inkbird's whole product line (temperature/humidity controllers like the ITC-308, BBQ thermometers like the IBBQ-4T, hygrometers, sous vide cookers, etc.) under one "smart home" umbrella, including a social "Community" feed.
- **Platform requirements:** iOS 15.0+ for iPhone/iPod touch, iPadOS 15.0+ for iPad, watchOS 9.0+ for Apple Watch, visionOS 1.0+ for Apple Vision Pro. (Android 5.0+ supported separately, per the marketing page.)
- **Languages:** English plus 20 others (Arabic, Czech, Danish, Dutch, Filipino, French, German, Hebrew, Italian, Japanese, Korean, Polish, Portuguese, Russian, Simplified Chinese, Spanish, Swedish, Thai, Turkish, Ukrainian).
- **Age rating:** 13+ (contains messaging/chat, user-generated content, and social-media-like features via the Community module).
- **Privacy disclosures (App Store "App Privacy" section):** The developer discloses collecting data **linked to the user's identity**, including:
  - Location (precise and coarse)
  - Contact Info
  - Identifiers
  - Usage Data
  
  Collected for **Analytics** and **App Functionality** purposes. Privacy policy: [inkbird.com privacy policy](https://www.inkbird.com/pages/inkbird-privacy-policy-chinese).
- **User sentiment (from App Store reviews):** Mixed. Positive notes: works well for basic monitoring/alerting once set up, accurate probes, long Bluetooth range for BT models. Recurring complaints:
  - The custom-temperature input uses a drag/dial control that reviewers find fiddly and imprecise versus a plain numeric keypad.
  - The app has on occasion "lost" a previously-paired device mid-cook, with unclear recovery steps.
  - Permission errors when trying to (re-)add a device.
  - Hardware longevity complaints (separate from the app itself) — some users report BBQ thermometer units failing to hold a charge after 6–12 months of use.
- **Recent app changelog highlights:** Face ID login, multi-account switching, a Community/social module, a redesigned Message Center, and a visual refresh of controller UIs (e.g., ITC-308-WIFI) — i.e., it's actively maintained but the release notes are mostly generic "bug fixes and performance improvements," so no official documentation of the wire protocol is published.

**Takeaway:** INKBIRD does not publish a public API or SDK for the IBBQ-4T. All communication is routed through Inkbird's own cloud/app, so any local/independent iPhone client has to be built by reverse-engineering the device's wire protocol rather than calling a documented API.

## 3. Underlying platform: Tuya

Like several other Inkbird devices analyzed by the community (see [inkbird-wifi-local-capture-reddit-findings.md](./inkbird-wifi-local-capture-reddit-findings.md) for the original 2020 investigation into the ITC-308 WiFi), the **IBBQ-4T is built on the Tuya IoT platform** — a white-label smart-home platform used by many rebranded "Smart Life" devices. This means the device:

- Provisions onto a 2.4GHz Wi-Fi network during setup (hence no 5GHz support).
- Talks to Tuya's cloud using a per-device **Device ID** and **local key**, the same credential pair documented in the earlier ITC-308 research.
- Can, in many cases, also be controlled **entirely on the local network** without the cloud, using the Tuya **local protocol** — this is the basis of the community integrations below.

### Confirmed community reverse-engineering of the IBBQ-4T

Multiple independent Home Assistant users have already built working **local, cloud-free** integrations for the IBBQ-4T using the [LocalTuya](https://github.com/rospogrigio/localtuya) Home Assistant custom integration (which implements the Tuya local key protocol directly, no Inkbird/Tuya cloud dependency once the key is extracted):

- [400HPMustang/ha-bbq-monitor](https://github.com/400HPMustang/ha-bbq-monitor) — full Home Assistant package (helpers, templates, automations, dashboard) for the IBBQ-4T, documented DP (Tuya "datapoint") map in [`docs/LOCAL_TUYA.md`](https://github.com/400HPMustang/ha-bbq-monitor/blob/main/docs/LOCAL_TUYA.md).
- [kbrown01/ibbq-4t](https://github.com/kbrown01/ibbq-4t) — an earlier, independent Home Assistant Lovelace panel for the same device, also built on LocalTuya.
- Related Inkbird/Tuya reverse-engineering projects for sibling devices: [fhainz/Tuya-Inkbird](https://github.com/fhainz/Tuya-Inkbird) (IBS-M2 Wi-Fi gateway + wireless probes) and [Ktibi80/Inkbird-ISC-027BW-](https://github.com/Ktibi80/Inkbird-ISC-027BW-) (ISC-027BW, which required discovering a CRC-16/Modbus checksum Inkbird's firmware silently requires on writes).

### IBBQ-4T Tuya datapoint (DP) map (from community testing)

> **Update:** this table reflects the original community-sourced findings. It has since been superseded by a more complete, officially-named DP list (confirmed directly via Tuya's Cloud API, including a correction to the battery scaling below) — see [docs/tuya-protocol-and-key-extraction.md §5](./tuya-protocol-and-key-extraction.md#5-reading-live-data-via-the-cloud-api-directly-no-local-protocol-needed).

| DP | Meaning | Notes |
|---:|---|---|
| 19 | Temperature unit | Values: `f` (Fahrenheit) / `c` (Celsius) |
| 101 | Battery level (%) | ~~No scaling needed~~ **Correction:** observed raw value `100000` right after a full charge — divide by 1000 for a 0–100 percentage. |
| 104 | Mute | Boolean switch |
| **107** | **Packed raw data for all 4 probes** | Base64-encoded blob; see decoding below. May need to be added as a "Manual DP" since some LocalTuya setups don't auto-discover it. |
| 111 | Probe connectivity bitmask | **Active-low**: bit = `0` means that probe is connected, bit = `1` means disconnected |
| 1, 102, 105 | Present but unused by current community projects | Not yet mapped/needed |

**Decoding DP107 (probe temperatures):** DP107 is a base64-encoded binary blob. Each probe's temperature is stored as a **signed little-endian 16-bit integer** ("short"), at a 4-byte stride:

- Probe 1 → bytes 0–1
- Probe 2 → bytes 4–5
- Probe 3 → bytes 8–9
- Probe 4 → bytes 12–13

The raw signed short is divided by **100.0** to get the temperature in the unit DP19 is set to (e.g., raw `7250` → `72.50°F`). A raw value of `-10` (i.e., `-0.10` after scaling) signals "no probe/no reading" for that channel.

**Decoding DP111 (probe connectivity):** Treat the value as a small integer and test each of the low 4 bits (one per probe), where a `0` bit means **connected**:

| DP111 value | Connected probes |
|---:|---|
| 15 | none |
| 14 | probe 1 only |
| 13 | probe 2 only |
| 11 | probe 3 only |
| 7 | probe 4 only |
| 0 | all four |

(Other values represent combinations of the above bits.)

### What this means for our iPhone app

1. **Local key extraction is the first milestone.** Like the ITC-308 case, we'll need the device's Tuya **Device ID** and **local key** before any local polling/decoding is possible. These can be obtained via:
   - The Tuya IoT Platform developer portal (link your Inkbird/Smart Life app account under "Cloud → Development" and pull credentials from the API Explorer / Device Management), as documented by the `Ktibi80/Inkbird-ISC-027BW-` project, or
   - A local discovery/sniff approach similar to `tuya-convert`'s `tuya-discovery.py`, used in the original 2020 ITC-308 thread.
2. **The wire protocol is already decoded for this exact device** by the Home Assistant/LocalTuya community (DP map above), so we don't have to start from raw packet captures — we can validate against a known-good reference implementation.
3. **Swift implementation options:**
   - Implement the Tuya local protocol (TCP, port 6668, AES-ECB/AES-GCM depending on protocol version 3.1/3.3/3.4) natively in Swift, porting logic from LocalTuya/`tinytuya` (Python; actively maintained and already supports protocol versions up to 3.5, unlike the older `tuyadump` tool that stalled the original 2020 reddit investigation).
   - Alternatively, call the official **Tuya Cloud API** (requires a Tuya IoT Platform developer account linked to the device, and an internet round-trip instead of a fully local connection).
4. **No official/public API exists** from Inkbird directly — any integration must go through Tuya's local or cloud protocol, not an Inkbird-specific one.

## 4. Observed in the wild (user's own IBBQ-4T, via the official app)

A screenshot of the official INKBIRD app's device screen for this exact IBBQ-4T unit confirms several points from the research above:

- **Connectivity:** The iOS status bar shows an active **Wi-Fi** icon (no Bluetooth glyph) while the device reads **"CONNECTED"** — consistent with Inkbird's EU spec sheet listing the IBBQ-4T as Wi-Fi-only (no Bluetooth), resolving the ambiguity raised by some retail listings.
- **Per-probe UI layout:** Each of the 4 probes gets its own card showing:
  - A preset/brush icon ("No settings" when no cook preset is assigned)
  - The current temperature reading in large text (e.g., `62°F`) with "No Preset" label when no target/alarm profile is active
  - A probe-number badge (`4`, `1`, etc.)
  - A countdown timer (`00:00:00`) with a progress bar
  - A target-temperature thermometer icon ("No settings" when no alarm threshold is set)
  - Three action buttons per probe: a history/graph icon, an alarm/timer icon, and a calibration (thermometer) icon
- **Disconnected probe state:** A probe with nothing plugged in is shown grayed out with the label **"No connection probe"** — this is the human-readable UI rendering of the `DP111` active-low connectivity bitmask documented in §3 above (i.e., the app is reading exactly that datapoint to decide whether to show a live reading or "No connection probe").
- **Battery:** The header shows a battery icon and percentage (`2%` in this capture) — this is almost certainly a direct rendering of `DP101`.
- **Top-level controls:** A gear/settings icon (device settings) and a "More" menu in the nav bar, alongside the device name and a "CONNECTED" link-status indicator.

This gives us a concrete UI reference to replicate/improve upon in our own app, and empirically supports the DP map pulled from the LocalTuya community projects — i.e., the datapoints they reverse-engineered appear to be exactly what drives the official app's own UI.

## 5. Open questions to validate once hardware is in hand

- [x] Confirm via direct inspection whether our specific IBBQ-4T unit exposes Bluetooth at all — **resolved**: the official app's screen for this unit shows an active Wi-Fi icon (no Bluetooth) in the iOS status bar while "CONNECTED" (see §4), so this unit is Wi-Fi-only and the app should target `Network`/TCP-based Tuya-local or Tuya Cloud API, not `CoreBluetooth`.
- [ ] Extract our unit's Tuya Device ID + local key (via Tuya IoT Platform account linkage or local discovery).
- [ ] Validate the DP19/101/104/107/111 map above against our own device/firmware revision — Inkbird is known to vary firmware/protocol revisions across batches (as seen with ITC-308's 3.1 vs. 3.3 split in the original investigation), so DP numbers and encoding should be reconfirmed empirically before relying on them.
- [ ] Decide between a **local-only** (Tuya local key + direct TCP) architecture and a **cloud-relay** (Tuya Cloud API) architecture for the iOS app, trading off "works without Inkbird's servers" against "simpler/more stable to implement."
