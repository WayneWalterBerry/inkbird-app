# INKBIRD App Screenshots (IBBQ-4T reference)

Reference screenshots of the official INKBIRD app, captured to help reproduce its UI/UX for the IBBQ-4T-focused iPhone app described in [../PLAN.md](../PLAN.md). These are visual reference material only — see [../docs/](../docs) for written research and [../PLAN.md](../PLAN.md) for project progress.

## Captured so far

| File | Screen |
|---|---|
| [01-device-dashboard-4-probes.jpg](01-device-dashboard-4-probes.jpg) | Device dashboard — all 4 probe cards (preset, instant temperature, timer, graph/alarm/calibration buttons), battery %, connection status |
| [02-device-settings-more-menu.png](02-device-settings-more-menu.png) | Device settings screen (reached via "More") — Device Information, Offline Notification toggle, Device Update, Remove Device |
| [03-device-information.png](03-device-information.png) | Device Information screen — Virtual ID, IP, MAC, Time Zone, Signal Strength |
| [04-home-family-member.png](04-home-family-member.png) | Home/Family member detail screen (Me → Home Management) |
| [05-cloud-development-authorization.png](05-cloud-development-authorization.png) | Me → Cloud Development Authorization — lists third-party Tuya Cloud Projects authorized against the account |
| [06-history-graph.jpg](06-history-graph.jpg) | Per-probe temperature history graph (reached via the probe card's graph icon) — date picker, per-probe/All tabs, highest/lowest markers, share icon |
| [07-preset-food-doneness.jpg](07-preset-food-doneness.jpg) | Preset screen (reached via the probe card's calibration icon) — Food type (Beef/Veal/Lamb/Pork), Taste/doneness (Rare/M.Rare/Medium), Default vs. Custom target temperature with a dial. **Note:** this screen appears to combine the food/doneness preset with the target temperature setting — needs confirmation on whether a separate dedicated "Target Alarm" screen exists elsewhere, or if this is the same screen. |
| [08-timer-set.jpg](08-timer-set.jpg) | Timer set screen (reached via the probe card's alarm/clock icon) — H/M/S wheel picker, Remarks text field, Remove/Set up buttons |

## Still needed

Screens not yet captured that would help reproduce the app faithfully:

- [ ] Main device list / home screen (multiple devices, if any)
- [ ] Add Device / pairing flow (device category picker, SmartConfig/AP mode instructions, Wi-Fi credential entry, pairing progress)
- [ ] Dedicated target/alarm (min/max) temperature screen, if distinct from the Preset screen above
- [ ] Push notification / alarm-triggered screen
- [ ] App login/registration screen
- [ ] General app settings / profile (Me tab top-level)
- [ ] Unit toggle (°F/°C) and mute control, if exposed outside the dashboard
