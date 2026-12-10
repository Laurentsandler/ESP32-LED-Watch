# Firmware (Arduino IDE)

1. Arduino IDE → **Boards Manager** → install **esp32** by Espressif (3.x).
2. **Library Manager** → install **Adafruit NeoPixel**.
3. Open `ESP32_LED_Watch/ESP32_LED_Watch.ino`.
4. Tools → Board: **ESP32C3 Dev Module**, USB CDC On Boot: **Enabled**, Flash Size: **4MB**.
5. Plug in the watch over USB-C, pick its port, click **Upload**.

## Uploading tips
- No button or auto-reset circuit is needed: the ESP32-C3's built-in USB enters download mode automatically.
- The watch deep-sleeps after ~5 s, which disconnects USB. While **charging** it stays awake, so just plug it in (with the battery not full) and upload. Otherwise touch the case right before clicking Upload.
- If it ever won't connect: short the **TP_IO9** pad to GND while plugging in USB (forced download mode), upload, then re-plug.

## Tuning the touch pad
Open the Serial Monitor (115200) and touch the case: it prints `touch delta`. Adjust `CAP_SENSITIVITY` / `CAP_THRESHOLD` at the top of the sketch.

## Time
Set to the compile time on first power-up, then kept by the ESP32 RTC (32.768 kHz crystal) through deep sleep. Re-upload to correct it.
