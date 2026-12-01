# Capturing Inkbird WiFi Data Locally — Findings from Reddit

**Source:** [Capturing data from Inkbird WiFi locally? – r/Homebrewing](https://www.reddit.com/r/Homebrewing/comments/fen8uq/capturing_data_from_inkbird_wifi_locally/)
**Posted by:** u/mathuin2
**Date:** March 7, 2020
**Score:** 24 upvotes, 31 comments

> This document summarizes the discussion in the thread above, where a homebrewer tries to intercept and decode the data an Inkbird WiFi temperature controller sends to Inkbird's cloud servers, with the goal of recording the data locally (e.g., into InfluxDB/Grafana or a brewing-tracker app) instead of relying on the Inkbird mobile app.

## Original Post

> I am happy with my Inkbird WiFi so far but I'm not a fan of the Inkbird app. I would love to maintain the data locally instead of having my device reach out to the Inkbird servers. Is anyone doing this?

The device in question is an **Inkbird ITC-308 WiFi** temperature controller — a popular controller among homebrewers, typically used to control a fermentation chamber/chest freezer with a heating pad and/or compressor, via a hard-wired temperature probe (no Bluetooth on this model).

## Key Technical Findings

### 1. The device is a rebadged Tuya (Smart Life) IoT device

The single most important discovery in the thread: **the Inkbird WiFi controller is built on the Tuya IoT platform** (the same white-label smart-home platform used by countless rebranded "Smart Life" WiFi plugs, bulbs, and sensors). This means existing Tuya reverse-engineering tools can be applied to it.

### 2. Device discovery — getting the Device ID and local key

Using [`tuya-convert`'s discovery script](https://github.com/ct-Open-Source/tuya-convert/blob/master/scripts/tuya-discovery.py), the OP was able to passively capture the device's broadcast traffic and extract:

- **Device ID** — a concatenation of an 8-decimal-digit value and the device's MAC address in hexadecimal.
- **Local key** — a 16-character string that looks like base64, used to decrypt the local/cloud protocol traffic.

This confirmed the "security" of the pairing/provisioning process could be broken passively, without needing to flash or re-pair the device.

### 3. Attempting to decode the protocol

With the device ID and key in hand, the OP tried [`tuyadump`](https://github.com/py60800/tuyadump) (written in Go) to interrogate the device and parse the decrypted binary payloads.

- **Blocker:** The Inkbird unit was running **Tuya protocol revision 3.3**, while `tuyadump` at the time only supported **revision 3.1**.
- A partial spec for the newer protocol revision was referenced in [codetheweb/tuyapi issue #175](https://github.com/codetheweb/tuyapi/issues/175), but it contained nothing device-specific, so reverse-engineering stalled there.
- The OP offered to buy someone an Inkbird WiFi unit in exchange for updating `tuyadump` and/or `tuyapi` (JavaScript) to support protocol 3.3. One commenter (u/edward_snowedin, who had prior experience reverse-engineering Chinese RGB WiFi bulbs for Home Assistant) volunteered to help, but the thread doesn't show a confirmed resolution.

### 4. Raw network traffic observations (via Wireshark)

Before the Tuya connection was identified, the OP sniffed the device's local traffic directly with Wireshark and observed:

- The device emits **~230-byte broadcast UDP packets**, where only **two bytes change** between packets.
- Hypothesis from the thread: the static portion is device-identifying information, and the two changing bytes likely encode temperature (plenty of range for -40°F to 212°F) plus possibly a heating/cooling state flag and/or a time component.
- Over ~90 minutes of capture, only UDP broadcast and ARP traffic was observed — no indication the controller's settings had changed during the capture window, so it stayed inconclusive.
- A separate related thread was referenced: [Inkbird 308 WiFi — Tilt/iSpindel interconnection hack](https://www.reddit.com/r/Homebrewing/comments/byvee1/inkbird_308_wifi_tiltispindel_interconnection_hack/), which reportedly helped confirm the Tuya connection.

### 5. Red herrings / clarified misconceptions

- One commenter initially suggested the device might be a **Bluetooth iBeacon**, but this was a mix-up with the **Tilt Hydrometer** (a different, Bluetooth-based brewing sensor) — the Inkbird ITC-308 WiFi has no Bluetooth; it's WiFi-only with a hard-wired probe.
- General brainstorm ideas floated early in the thread (before Tuya was identified) that were not pursued further:
  - Using an Arduino/computer-vision setup to read the physical seven-segment display (e.g., via [gabrielburnworth/SSD-Reader](https://github.com/gabrielburnworth/SSD-Reader)).
  - Wiring a separate DS18B20 1-Wire temperature probe directly to a Raspberry Pi instead of trying to intercept the Inkbird's data (simple, ~$1 ICs, but requires a second physical probe since sharing the single probe with two devices is problematic).
- Man-in-the-middle concerns were raised (certificate validation, whether firmware updates could break any workaround over time), but since the local key could be retrieved and the protocol isn't end-to-end sealed against local decryption, this wasn't a blocking issue — the remaining blocker was purely the unsupported protocol version in available tooling.

## Tools / Links Referenced in the Thread

| Tool / Resource | Purpose |
|---|---|
| [ct-Open-Source/tuya-convert](https://github.com/ct-Open-Source/tuya-convert) (`tuya-discovery.py`) | Passively discovers Tuya device ID + local key from broadcast traffic |
| [py60800/tuyadump](https://github.com/py60800/tuyadump) | Interrogates/decrypts Tuya device traffic (Go); only supported protocol 3.1 at the time |
| [codetheweb/tuyapi](https://github.com/codetheweb/tuyapi) (issue #175) | JavaScript Tuya client library; issue tracked partial protocol 3.3 spec |
| [gabrielburnworth/SSD-Reader](https://github.com/gabrielburnworth/SSD-Reader) | Computer-vision seven-segment display reader (considered, not used) |
| Wireshark | Captured raw local UDP broadcast traffic from the device |
| Brewfather (mentioned) | Has a "stream" input accepting JSON messages — a potential destination for captured data |
| InfluxDB + Grafana (mentioned, from a related post) | Suggested stack for self-hosted logging/dashboarding once data is captured |

## Outcome / Open Questions

The thread ends without a definitive, published solution — the last concrete block was **Tuya protocol revision 3.3 not being supported by available open-source decoding tools** at that time (March 2020). Commenters expressed continued interest (wanting to log data into Brewfather, InfluxDB/Grafana, or a custom dashboard) but no one in the thread confirmed a complete working pipeline.

### Takeaways for local Inkbird data capture

1. Confirm whether the target Inkbird model is Tuya-based (most WiFi models reportedly are) by running Tuya discovery tooling against its broadcast traffic.
2. If Tuya-based, obtain the device ID and local key via `tuya-discovery.py` or equivalent.
3. Check the Tuya protocol version in use — newer firmware may require protocol 3.3+ support, which may not be present in older forks of `tuyadump`/`tuyapi`. Newer versions of community Tuya libraries (e.g. `tinytuya`) have since added 3.3/3.4/3.5 protocol support and may resolve the blocker this thread hit.
4. Once decrypted, the payload is a small binary/JSON-ish data-point structure (DPS) keyed by numeric IDs — mapping those IDs to meaningful fields (temperature, setpoint, heating/cooling relay state) requires empirical correlation (change a setting, see which DPS value changes).
5. For non-Tuya or unresponsive devices, a local DS18B20 probe wired to a Raspberry Pi is a simple, independent fallback that bypasses the Inkbird's own telemetry entirely, at the cost of needing a second physical probe.

## Full Comment Thread (chronological, with nesting depth)

1. **(depth 0) DarkSotM** (+5): Are you tech savvy? Could you use Wireshark to intercept the data? It's probably encrypted — email Inkbird and ask about an API. An Arduino could hijack the signal to the seven-segment display if you're willing to open it up. A Raspberry Pi with a camera could run computer vision to monitor it. "I'm a geek though, so I realize not everyone wants to turn everything into a project."
2. **(depth 1) mathuin2** (OP, +4): Reasonably tech-savvy. Identified the device is spitting out 230-byte broadcast UDP packets where only two bytes change. Plans to unplug the device to confirm whether it keeps broadcasting. Has a spare Raspberry Pi to potentially use as a seven-segment camera reader via [SSD-Reader](https://github.com/gabrielburnworth/SSD-Reader).
3. **(depth 2) DarkSotM** (+4): If only two bytes change, reverse engineering should be feasible — log the actual value alongside the two changing bytes and look for correlation. (Plus a tongue-in-cheek "brewing is like programming" analogy.)
4. **(depth 3) websagacity** (+2): "Duuuuuude!"
5. **(depth 4) DarkSotM** (+3): "I prefer 'Your Dudeness.'"
6. **(depth 5) websagacity** (+2): "Your Royal Dudeness, that was an incredible analogy. I'm a programmer, and I loved it."
7. **(depth 3) Krypto_47** (+1): Also enjoyed the analogy as a programmer/brewer.
8. **(depth 2) _o-0_** (+2): Hasn't found any public API; wonders what's actually on the wire. Guesses the static part is device ID info, two changing bytes could be temperature plus heating/cooling state and/or time. Asks how the OP was reading the data.
9. **(depth 3) mathuin2** (+1): The app is good for settings; data was read via Wireshark. Plans to capture another hour hoping to catch the device talking to the server.
10. **(depth 4) _o-0_** (+2): Suggests running Wireshark for an hour while deliberately changing inputs (temp, setpoint, heating/cooling) and timestamping them to correlate with the raw bytes.
11. **(depth 5) mathuin2** (+1): Ran Wireshark for ~90 minutes; still just UDP/ARP traffic, no useful signal since no settings were changed during capture. Plans to look again the next morning.
12. **(depth 0) pollodelamuerte** (+3): Asks whether the connection is secure/encrypted and certificate-validated. If not, you can listen in; if certificates aren't validated you could MITM it; if they are, and it can't be updated via the app, there's a long-term IoT-obsolescence risk.
13. **(depth 1) mathuin2** (+1): Reports the security has already been broken — obtained the device's ID and key. Still looking for a tool to parse the decrypted binary blob.
14. **(depth 2) pollodelamuerte** (+2): "Share your findings with the class!!"
15. **(depth 3) mathuin2** (+1): Details the breakthrough — [tuya-discovery.py](https://github.com/ct-Open-Source/tuya-convert/blob/master/scripts/tuya-discovery.py) identified the device from broadcast packets (ID = 8-digit decimal + MAC in hex; key = 16-char base64-looking string). [tuyadump](https://github.com/py60800/tuyadump) could interrogate the device but only supports protocol 3.1, while this unit uses 3.3; partial spec is in [tuyapi issue #175](https://github.com/codetheweb/tuyapi/issues/175) but nothing device-specific. Offers to buy someone a unit in exchange for adding 3.3 support to `tuyadump`/`tuyapi`.
16. **(depth 4) edward_snowedin** (+2): Volunteers to do the work, citing prior experience reverse-engineering Chinese RGB WiFi bulbs for Home Assistant.
17. **(depth 5) mathuin2** (+1): Reached out via chat, offers to also use DMs.
18. **(depth 5) paulfielding** (+1): Asks (likely later) whether they ever got anywhere with this.
19. **(depth 0) websagacity** (+2): Also interested; notes Brewfather has a stream input accepting JSON messages that captured data could feed into. Also notes a DS18B20 1-Wire probe can be wired directly to a Raspberry Pi as a cheap (~$1 IC), simple, independent alternative.
20. **(depth 0) wickedpissa** (+2): Tech-savvy but non-coder; points to a related thread — [Inkbird 308 WiFi Tilt/iSpindel interconnection hack](https://www.reddit.com/r/Homebrewing/comments/byvee1/inkbird_308_wifi_tiltispindel_interconnection_hack/) — as a helpful prior reference. Has multiple Inkbirds and wants to push data to another interface.
21. **(depth 1) mathuin2** (+1): Thanks for the pointer — confirms the device uses Tuya and that `tuya-discovery.py` retrieved the device ID and key; plans to check Tuya APIs for support.
22. **(depth 0) expressly_ephemeral** (+1): Claims it's unencrypted and a standard iBeacon (Bluetooth) device, capturable with any Bluetooth receiver; had a prior proof-of-concept.
23. **(depth 1) mathuin2** (+1): Notes this model is WiFi-only (no Bluetooth) with a hard-wired probe, and asks which model used iBeacon.
24. **(depth 2) expressly_ephemeral** (+4): Clarifies the mix-up — confused "Inkbird" with the "Tilt" hydrometer. Disregards the iBeacon suggestion.
25. **(depth 0) Coachtzu** (-3): Jokingly questions whether the post belongs on r/Homebrewing since it looks like a general tech/IoT question.
26. **(reply) mathuin2**: Links the [Inkbird ITC-308 WiFi](https://inkbird.shop/products/itc-308-wifi) product page, explaining it's a popular homebrew temperature controller; wants to store data himself to build his own dashboard rather than rely on Inkbird's app.
27. **(depth 2) Coachtzu** (+5): Apologizes — thought it was about homebrew software, not hardware reverse engineering.
28. **(depth 3) mathuin2** (+2): If the data were local, graphs could be generated for his homebrew-tracking software; for now, just wants the raw data to understand how it changes.
29. **(depth 2) fissionc** (+3): Also interested in downloading the data log; just started using the ITC-308.
30. **(depth 1) DarkSotM** (+3): Clarifies for Coachtzu that it's a temperature controller, likely attached to a fermentation chamber or kegerator — OP just didn't give context initially.
31. **(depth 2) mathuin2** (+4): Agrees context was light — the probe is in a chest freezer with a germination mat as the heat source, doing a good job holding temperature; wants better visibility into the underlying data.

---
*This document was compiled from an archived (Wayback Machine) snapshot of the original Reddit thread, as direct access to reddit.com was blocked in the research environment used to produce this summary.*
