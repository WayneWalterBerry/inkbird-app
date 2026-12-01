---
name: tuya-device-credentials
description: 'Extract the Tuya Device ID and local_key for an Inkbird IBBQ-4T (or any other Tuya-based Inkbird/Smart Life Wi-Fi device) via the Tuya IoT Platform and the tinytuya wizard, so the device can be polled locally over Wi-Fi without the Inkbird/Tuya cloud. Use when the user asks to pair, link, authorize, or get credentials for their Inkbird/Tuya smart device, or mentions device_id, local_key, tinytuya, Tuya IoT Platform, Smart Life account linking, or LocalTuya.'
---

# Getting the Tuya Device ID and Local Key

## When to use

Use this skill before writing any code that talks directly to an Inkbird Wi-Fi device (e.g. the IBBQ-4T). Inkbird does not publish a public API; the device is a rebadged Tuya device, and reading/controlling it locally requires its Tuya **Device ID** and **local_key** (an AES key unique to that device's current pairing).

## Why this is necessary

- The IBBQ-4T's USB port is **charging-only** (confirmed in the official manual — see [docs/ibbq-4t-official-manual.md](../../../docs/ibbq-4t-official-manual.md)); there is no USB data/debug interface to pull credentials from.
- The official INKBIRD app does not expose the Device ID/local_key anywhere in its UI.
- The only supported way to obtain them is through a **Tuya IoT Platform** developer account linked to the same app account the device is paired to, which is the standard approach used by the Home Assistant **LocalTuya** community (the same approach that produced the DP map documented in [docs/inkbird-official-app-and-ibbq-4t-research.md](../../../docs/inkbird-official-app-and-ibbq-4t-research.md)).

## Prerequisites

- The device is already set up and paired in the official INKBIRD app (connected to 2.4GHz Wi-Fi, showing "CONNECTED").
- Python 3 available locally, with the `tinytuya` package (`pip install tinytuya`) — actively maintained and supports Tuya protocol versions through 3.5 (unlike the older `tuyadump` tool that stalled on protocol 3.3 in earlier community research).
- A free Tuya IoT Platform account: <https://iot.tuya.com>.

## Procedure

### 1. Create a Tuya IoT Platform Cloud project

1. Sign up / log in at <https://iot.tuya.com>.
2. Go to **Cloud → Development** → **Create Cloud Project**.
3. Choose **Industry: Smart Home**, and pick the **Data Center / region** closest to where the device was originally provisioned (e.g. US-West, EU, China) — this must match the region the INKBIRD app itself uses, or linking will fail.
4. When prompted, authorize the default API services for a Smart Home project (these are usually auto-added): **IoT Core**, **Authorization Token Management**, **Industry Basic Service**, **Identity and Access Management**, **Smart Home Basic Service**.
5. Note the project's **Access ID** and **Access Secret** (Cloud → Development → your project → Overview) — treat these like a password.

### 2. Pair the device directly in the Smart Life app, then link that account

A Tuya Cloud Project can only see devices that are actually registered to an account via a Tuya-ecosystem app pairing session. **Linking an existing INKBIRD-only pairing into the Cloud Project does not work** — "Automatic Link," per-device "Share Device," and family-member-invite flows were all tried and none caused the device to become visible to the Cloud Project, even with the device online. The only procedure that reliably works is re-pairing the device directly inside the **Smart Life** app:

1. Install the official **Smart Life** app (verify the publisher is **Tuya Smart Inc.**, package `com.tuya.smart` on Android) — do not install unrelated OEM lookalikes.
2. Register/log into Smart Life with the account you intend to link to the Cloud Project.
3. In Smart Life, tap **"+" → Add Device**, choose the matching device category, and pair the device following the same SmartConfig/AP Wi-Fi provisioning flow described in the device's manual (same Wi-Fi network it already uses).
   - This is what actually registers the device under that Smart Life account on Tuya's backend — simply sharing/inviting an *existing* pairing is not sufficient.
   - This can disconnect the device from the INKBIRD app, since a Tuya device is normally bound to one owning app/account's pairing at a time for local control. Re-pair it in INKBIRD afterward if you want to keep using that app too — this does not invalidate the `local_key` already extracted for your own use.
4. In the Tuya IoT Platform project, go to **Devices** tab → **Link App Account** → **Add App Account** → **Tuya App Account Authorization**, and scan the displayed QR code **from the Smart Life app** (Me tab → Scan).
5. Once linked, the device should appear under the project's **Devices → All Devices** list, showing **Online**.
6. Set **Device Permission** to **Read + Control** if you plan to send commands (not just read status); default may be read-only.
7. Note the **Device ID** shown in the device list.

### 3. Run the tinytuya wizard to extract the local_key

```powershell
pip install tinytuya
python -m tinytuya wizard
```

The wizard will prompt interactively for the Access ID, Access Secret, and region if not passed as flags; non-interactively:

```powershell
python -m tinytuya wizard -y -region <region> -key <ACCESS_ID> -secret <ACCESS_SECRET> -device <DEVICE_ID> -nocolor
```

Where `<region>` is one of `us`, `eu`, `cn`, `in` matching the data center chosen in step 1.

This produces `devices.json` (and `tuya-raw.json`) in the current directory, containing each linked device's `id` (Device ID), `key` (the **local_key**), `mac`, IP (if discoverable on the current LAN), and its datapoint (`dps`) snapshot.

### 4. Validate locally

```powershell
python -m tinytuya scan
```

This passively listens for Tuya devices broadcasting on the local network and reports their IP address and protocol version (expect **3.3**, but verify — Inkbird has shipped different protocol revisions across firmware batches for other devices). Cross-check the discovered IP/Device ID against `devices.json`.

Then do a one-off status read to confirm the local_key actually works end-to-end:

```python
import tinytuya
d = tinytuya.OutletDevice('<DEVICE_ID>', '<DEVICE_IP>', '<LOCAL_KEY>')
d.set_version(3.3)
print(d.status())
```

A successful `status()` call returning a `dps` dictionary (see the DP map in [docs/inkbird-official-app-and-ibbq-4t-research.md](../../../docs/inkbird-official-app-and-ibbq-4t-research.md) for what DP19/101/104/107/111 mean) confirms the credentials are correct and the device is reachable locally.

## Security / handling notes

- The **local_key** and the Tuya **Access ID/Secret** are sensitive credentials — handle them like passwords.
- **Never commit `devices.json`, `tuya-raw.json`, or any `.env`/credentials file to this repository.** Add them to `.gitignore` immediately after generating them (see [scripts/gitignore-snippet.txt](./scripts/gitignore-snippet.txt)).
- Store the local_key in the iOS Keychain once it's used inside the actual app — not in a plist, UserDefaults, or source code.
- Re-pairing the device (factory reset, firmware update, or changing which Wi-Fi network it's on) typically invalidates the local_key; this whole procedure then needs to be repeated.

## Troubleshooting

- **Device doesn't show up after linking:** the device must be paired directly inside the app whose account was linked to the Cloud Project (see step 2) — sharing or inviting access to an existing pairing from a different app (e.g. INKBIRD) does not make it visible to the Cloud Project.
- **Region/data-center mismatch:** the Cloud project's region must match the region the app account was registered under, or the linked device won't appear.
- **`tinytuya scan` finds nothing:** confirm the machine running the scan is on the **same Wi-Fi network/subnet** as the device (not a guest network or VLAN-isolated network), and that no firewall is blocking UDP broadcast traffic.
- **Protocol version errors (`ERR_KEY`/decrypt failures) in `status()`:** try other versions (`3.1`, `3.2`, `3.4`) via `d.set_version(...)` — Inkbird devices have shipped different protocol revisions across firmware batches.

## Reference

- [docs/inkbird-wifi-local-capture-reddit-findings.md](../../../docs/inkbird-wifi-local-capture-reddit-findings.md) — original 2020 community investigation establishing that Inkbird Wi-Fi devices are Tuya-based.
- [docs/inkbird-official-app-and-ibbq-4t-research.md](../../../docs/inkbird-official-app-and-ibbq-4t-research.md) — IBBQ-4T-specific Tuya DP map, sourced from existing Home Assistant/LocalTuya community projects.
- [docs/ibbq-4t-official-manual.md](../../../docs/ibbq-4t-official-manual.md) — official manual, confirming USB is charging-only.
- [tinytuya on GitHub](https://github.com/jasonacox/tinytuya)
- [LocalTuya on GitHub](https://github.com/rospogrigio/localtuya)
