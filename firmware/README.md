# Firmware

ESP-IDF (v5.2 or newer) project for the ESP32-C3FH4.

## Build & flash
```bash
. $IDF_PATH/export.sh
idf.py set-target esp32c3
idf.py build
idf.py -p /dev/cu.usbmodem* flash monitor     # flashes over the watch's USB-C port
```
No button needed: esptool resets the C3 into download mode over USB-Serial-JTAG.
If a firmware ever disables USB, short **TP_IO9** to GND while plugging in.

## What it does
- Touch the case → CAP1203 pulls GPIO3 low → wakes from deep sleep
- Shows the time for ~4 s: **orange = hour**, **blue = minute** (8 positions)
- While charging: green battery-level ring first
- Below ~3.45 V the LEDs are skipped (XL-1615 needs ~3.5 V)
- Back to deep sleep; LED rail fully switched off

## Tuning the touch pad
Run `idf.py monitor` and touch the case: the log prints `touch delta`.
Adjust `CAP_SENSITIVITY` and `CAP_THRESHOLD` at the top of `main/main.c`.

## Notes
- Time is set from the build time after a full power loss (first boot); it keeps running through deep sleep.
- `CONFIG_RTC_CLK_SRC_EXT_CRYS` runs the ESP32 RTC from the 32.768 kHz crystal (±20 ppm).
