# Inkbird IBBQ-4T — Official Product Manual (Transcribed)

> Transcribed from the official **IBBQ-4T English Product Manual** PDF, published by Inkbird at [inkbird.com/pages/ibbq-4t-manual](https://www.inkbird.com/pages/ibbq-4t-manual) (direct file: [IBBQ-4T_English_Product_Manual.pdf](https://www.inkbird.com/cdn/shop/files/IBBQ-4T_English_Product_Manual.pdf)). The PDF is image-based (no selectable text), so this transcription was produced by rendering each page and reading it directly. Reproduced here for engineering/interoperability reference as part of this project's research into the device.

## 01 | Get to know the device

Front display icons:
- Indicates the Centigrade Degree
- Indicates the Fahrenheit Degree
- Indicates Probes
- Indicates the Low Temperature Alarm
- Indicates Wi-Fi connection status
- Indicates the Battery Life
- Indicates the High Temperature Alarm
- Indicates the Current Temperature Value
- Indicates the Button (single physical button on the unit)

Ports/accessories:
- **USB Type-C Charging Port** (confirms USB-C, not micro-USB)
- **Probe Port(s)** — 4 numbered ports on the side of the unit
- **Probe with cable**
- **USB Charge Cable** (Length: 50cm)

## 02 | Quick Start Guide (Turn ON/OFF)

Press the power button for **1 second** to turn the device on. Press the power button for **3 seconds** to turn it off.

## 03 | Probe Installation

- Insert probes into the device when the power is turned on; the device will then display readings of the instant temperature.
- Make sure probes are inserted into the center of the food to get accurate temperature readings.

## 04 | Free App Download

Get **INKBIRD** from Google Play or the App Store for free, or scan the in-manual QR code to download directly.

Requirements to download smoothly:
- iOS devices must run **iOS 13 or above**.
- Android devices must run **Android 4.4 or above**.
- (A separate note elsewhere in the manual says to enable GPS location if your phone is Android, since Google Play requires it for Wi-Fi-provisioning apps.)

## 05 | Connect With Your Phone

1. **Register** before using the app. Select your Country/Region, enter your phone number or e-mail, then a verification code is sent to you; enter it to confirm your identity and complete registration. (If already registered, just log in.)
2. **Reset the IBBQ-4T** and enter connection/pairing mode: press the BBQ button **3 times** to reset or switch between configuration modes.
   - The Wi-Fi icon **flashes rapidly** in **SmartConfig** mode.
   - The Wi-Fi icon **flashes slowly** in **AP** mode.
   - The device needs **5 seconds** to respond when switching configuration modes — don't switch modes more often than every 5 seconds.
3. In the app, tap **"+"** or **"add device"**, choose **IBBQ-4T**, then connect the device to the phone following the on-screen prompts.

**Notes:**
- IBBQ-4T **only supports 2.4GHz Wi-Fi — 5GHz Wi-Fi is not supported.**
- IBBQ-4T **only supports WPA/WPA2 encryption** — check your router's encryption settings before connecting.
- The app needs **location access permission**, and **GPS location must be enabled** on the phone before pairing, on both Android and iOS — the phone's OS requires this to let the app scan for/configure Wi-Fi.

**Wi-Fi status icon meanings:**
- Flashes rapidly → SmartConfig mode.
- Flashes slowly → AP mode.
- No icon displayed → not connected to the Wi-Fi router (often caused by wrong Wi-Fi password or being too far from the router).
- Icon stays lit (solid) → connected to the Wi-Fi network successfully.

### App UI reference (per the manual's own screenshot/diagram)

Per probe, the app shows:
- **Connection Status** (top of device screen, e.g. "CONNECTED")
- **Set** (gear icon → device settings)
- **Preset** (a cooking/doneness preset icon, e.g. "Cold Smoke")
- **Instant Temperature** (large current reading)
- **Probe Number & Calibration** (numbered badge, e.g. `1`, `2`, ...)
- **Preset Temperature** (target), with **Maximum Preset Temperature** and **Minimum Preset Temperature** shown
- **Doneness** (e.g. "Done")
- **Graph** (history icon)
- **Timer** (countdown, `00:00:00`)

This matches what we independently observed in a live screenshot of the app for this project — see [inkbird-official-app-and-ibbq-4t-research.md](./inkbird-official-app-and-ibbq-4t-research.md).

## 06 | Specification

| Spec | Value |
|---|---|
| Dimensions | 88mm x 88mm x 39mm / 3.46" x 3.46" x 1.54" |
| Weight | 165g / 5.82oz |
| Battery | 2000mAh built-in lithium battery |
| Short Time Measurement Range | 0°C to 300°C (32°F ~ 572°F) |
| Continuous Monitoring Range | 0°C to 250°C (32°F ~ 482°F) |
| Temperature Accuracy | ±1°C / ±1.8°F |
| Wireless Connection | Wi-Fi only. Requires 2.4GHz Wi-Fi (supports IEEE 802.11b/g/n) |
| Display Type | Black-and-white LCD with backlight |
| LCD display dimensions | 53mm x 35mm |
| Data storage | Free app storage (cloud, via the app/account) |
| Calibration | ±12°F / ±7°C |
| Temperature graph | Displayed continuously in-app; data can be downloaded |

## 07 | Battery

- Battery type: built-in rechargeable lithium battery
- Battery capacity: 2000mAh / 7.4Wh
- Adapter: 5V / 1A

## 08 | Battery Charging

- The empty battery icon flashes when the battery goes below 20%.
- The charging battery icon flashes while charging is in progress.
- The battery icon stays still (solid) once charging is done.
- Takes about **4 hours** to fully recharge; lasts about **26 hours** without backlight once fully charged.
- Use a 5V/1A adapter to charge the product.

## 09 | Frequently Asked Questions

**1. Why did it fail to connect to the Wi-Fi network?**
- Make sure the Wi-Fi icon is flashing. Press the button 3 times quickly to enter connection mode if there's no Wi-Fi icon showing.
- Make sure the Wi-Fi network is 2.4GHz — the device does not support 5GHz. IBBQ-4T only supports WPA/WPA2 encryption; change router settings if needed.
- Check that the Wi-Fi name and password are correct.
- Restart the Wi-Fi router and the device, then reconnect.
- Put the device and the phone as close as possible to the Wi-Fi router during the connection process.
- Allow the app to use the phone's location, and enable GPS on the phone.
- Try pairing the device with a different phone, or a phone running the other OS (iOS vs. Android).

**2. Why did the Wi-Fi icon disappear?**
- The distance between the device and the Wi-Fi router is too long and the signal is too weak.
- The Wi-Fi password is incorrect — reconnect with the correct password.

**3. Why can't I charge the device?**
- Use a standard **USB Type-C** cable.
- The device only supports standard USB charging.
- Fast charging is **not** available.

> **Relevant to this project:** the FAQ's charging troubleshooting section only ever discusses the USB port in terms of power delivery/charging speed — there is no mention anywhere in the manual of the USB port being used for data transfer, pairing, debugging, or any companion desktop software. This supports our working assumption that **the USB-C port is charging-only**; all device communication must happen over Wi-Fi.

**4. Are the probes waterproof?**
- No. Do not submerge the whole probe in liquid — it may lead to inaccurate readings.
- Air dry it, or place it in a 120°C oven for about half an hour after it gets wet.
- The probes can be washed with water, but the interlaces (connector end) should be kept dry.

## 10 | Warning

- Maximum temperature for short-time measurement is 300°C/572°F; maximum for long-time (continuous) measurement is 250°C/482°F. The probe and metal wire will burn out if temperature exceeds these limits.
- Do not put probes or the metal wire into fire, or let them contact a heating element/tube directly.
- Do not put probes or the metal wire into water — it may lead to inaccurate measurements.
- Do not press on the probes or metal wire too hard — it may damage the plastic film on the wire and cause a short circuit.
- Remove the black tip covers before using the probes.
- Probe cable: Teflon cable with stainless steel mesh, length about 120cm / 3.9ft, **non-waterproof**.

## 11 | Warranty

Inkbird provides a **12-month warranty** for all users from the purchase date — contact Inkbird for support if problems occur.

## 12 | Item List

In the box:
1. Thermometer x1
2. Probe x4
3. USB Cable x1
4. Probe Clip Holder x2
5. Manual x1
6. Warranty Card x1

## 13 | IC Warning (Canada / Innovation, Science and Economic Development Canada)

- This device contains licence-exempt transmitter(s)/receiver(s) that comply with ISED Canada's licence-exempt RSS(s). Operation is subject to two conditions: (1) this device may not cause interference, and (2) this device must accept any interference, including interference that may cause undesired operation of the device.
- The device meets the exemption from routine evaluation limits in section 2.5 of RSS-102 and complies with RSS-102 RF exposure requirements.
- This transmitter must not be co-located or operated in conjunction with any other antenna or transmitter. The equipment should be installed and operated with a minimum distance of **20 centimeters** between the radiator and the body.

(French-language equivalents of the above are included in the original manual but omitted here for brevity.)
