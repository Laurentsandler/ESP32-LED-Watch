/*
  ESP32 LED Watch - Arduino IDE sketch

  Board setup (Arduino IDE, "esp32" by Espressif, core 3.x):
    Board:             ESP32C3 Dev Module
    USB CDC On Boot:   Enabled
    Flash Size:        4MB
  Library: Adafruit NeoPixel (Library Manager)

  Behaviour:
    Touch the case -> watch wakes, shows the time for ~4 s, then deep sleeps.
      hour = orange, minute = blue (8 positions)
    While charging: green battery ring, and the watch stays awake so you can upload.
*/
#include <Wire.h>
#include <Adafruit_NeoPixel.h>
#include <sys/time.h>
#include "esp_sleep.h"
#include "soc/rtc.h"
#include "esp_private/esp_clk.h"

// ---- Pins ----
#define PIN_LED_DIN   21   // LED data (F1 -> F8 chain)
#define PIN_LED_EN    10   // HIGH = LED power on
#define PIN_SDA        2
#define PIN_SCL        8
#define PIN_TOUCH_INT  3   // CAP1203 ALERT#, active LOW
#define PIN_VBAT       4   // 1M/1M divider
#define PIN_CHRG      20   // TP4054 CHRG#, LOW = charging
#define NUM_LEDS       8
#define BRIGHTNESS    40   // 0-255, keep low for battery life

// ---- CAP1203 touch (I2C 0x28). Tune with the Serial Monitor. ----
#define CAP_ADDR        0x28
#define CAP_SENSITIVITY 0x2F   // reg 0x1F: 0x0F = most sensitive ... 0x7F = least
#define CAP_THRESHOLD   0x40   // reg 0x30: touch threshold

Adafruit_NeoPixel leds(NUM_LEDS, PIN_LED_DIN, NEO_GRB + NEO_KHZ800);

// ---------- CAP1203 ----------
void capWrite(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(CAP_ADDR); Wire.write(reg); Wire.write(val); Wire.endTransmission();
}
uint8_t capRead(uint8_t reg) {
  Wire.beginTransmission(CAP_ADDR); Wire.write(reg); Wire.endTransmission(false);
  Wire.requestFrom(CAP_ADDR, 1);
  return Wire.available() ? Wire.read() : 0;
}
void capInit() {
  if (capRead(0xFD) != 0x6D) { Serial.println("CAP1203 not found"); return; }
  capWrite(0x21, 0x01);            // enable CS1 only
  capWrite(0x27, 0x01);            // interrupt on CS1
  capWrite(0x28, 0x00);            // no repeat while held
  capWrite(0x1F, CAP_SENSITIVITY);
  capWrite(0x30, CAP_THRESHOLD);
}
void capClearInt() { capWrite(0x00, capRead(0x00) & ~0x01); }
int8_t capDelta() { return (int8_t)capRead(0x10); }

// ---------- Time ----------
// The ESP32 RTC keeps counting through deep sleep. On first power-up it is set to the compile time
// and switched to the external 32.768 kHz crystal (more accurate than the internal oscillator).
void timeInit() {
  if (esp_reset_reason() != ESP_RST_POWERON) return;
  rtc_clk_32k_enable(true);
  delay(1000);                                   // let the 32 kHz crystal start
  uint32_t cal = rtc_clk_cal(RTC_CAL_32K_XTAL, 1024);
  if (cal) {                                     // crystal running -> use it
    rtc_clk_slow_src_set(SOC_RTC_SLOW_CLK_SRC_XTAL32K);
    esp_clk_slowclk_cal_set(rtc_clk_cal(RTC_CAL_RTC_MUX, 1024));
    Serial.println("RTC: external 32.768 kHz crystal");
  } else {
    Serial.println("RTC: crystal not running, using internal oscillator");
  }
  const char *months = "JanFebMarAprMayJunJulAugSepOctNovDec";
  char mon[4]; int d, y, h, m, s;
  sscanf(__DATE__, "%3s %d %d", mon, &d, &y);
  sscanf(__TIME__, "%d:%d:%d", &h, &m, &s);
  struct tm t = {};
  t.tm_year = y - 1900; t.tm_mon = (strstr(months, mon) - months) / 3; t.tm_mday = d;
  t.tm_hour = h; t.tm_min = m; t.tm_sec = s;
  struct timeval tv = { mktime(&t), 0 };
  settimeofday(&tv, NULL);
}

// ---------- Battery ----------
int vbatMv() {
  long sum = 0;
  for (int i = 0; i < 8; i++) sum += analogReadMilliVolts(PIN_VBAT);
  return sum / 8 * 2;
}
bool charging() { return digitalRead(PIN_CHRG) == LOW; }

// ---------- LEDs ----------
// clock position 0..7 (0 = 12 o'clock, clockwise) -> LED index.
// F1 = 3 o'clock, then counter-clockwise every 45 deg (F3 = 12, F5 = 9, F7 = 6).
int posToLed(int pos) { return ((2 - pos) % 8 + 8) % 8; }

void ledsOn()  { digitalWrite(PIN_LED_EN, HIGH); delay(5); leds.begin(); leds.clear(); leds.show(); }
void ledsOff() { leds.clear(); leds.show(); digitalWrite(PIN_LED_EN, LOW); }

void showTime(float scale) {
  time_t now = time(NULL); struct tm t; localtime_r(&now, &t);
  int hpos = (int)(((t.tm_hour % 12) + t.tm_min / 60.0f) * 8 / 12 + 0.5f) % 8;
  int mpos = (int)((t.tm_min + t.tm_sec / 60.0f) * 8 / 60 + 0.5f) % 8;
  uint8_t b = BRIGHTNESS * scale;
  leds.clear();
  leds.setPixelColor(posToLed(mpos), leds.Color(0, b / 3, b));          // blue minute
  if (hpos == mpos) leds.setPixelColor(posToLed(hpos), leds.Color(b, b / 4, b));
  else              leds.setPixelColor(posToLed(hpos), leds.Color(b, b / 4, 0)); // orange hour
  leds.show();
}

void showBattery(int mv) {
  int lit = constrain((mv - 3400) * 8 / (4200 - 3400), 1, 8);
  for (int s = 0; s <= 20; s++) {
    float f = s <= 10 ? s / 10.0f : (20 - s) / 10.0f;
    leds.clear();
    for (int p = 0; p < lit; p++) leds.setPixelColor(posToLed(p), leds.Color(0, BRIGHTNESS * f, 0));
    leds.show(); delay(40);
  }
}

// ---------- Main ----------
void setup() {
  pinMode(PIN_LED_EN, OUTPUT); digitalWrite(PIN_LED_EN, LOW);
  pinMode(PIN_CHRG, INPUT_PULLUP);
  pinMode(PIN_TOUCH_INT, INPUT_PULLUP);
  Serial.begin(115200);
  delay(300);                                 // give USB serial a moment
  Wire.begin(PIN_SDA, PIN_SCL);
  timeInit();
  capInit();

  int mv = vbatMv();
  Serial.printf("vbat %d mV, charging %d, touch delta %d\n", mv, charging(), capDelta());

  if (mv > 3450 || charging()) {              // LEDs need ~3.5 V
    ledsOn();
    if (charging()) showBattery(mv);
    for (int s = 0; s <= 10; s++) { showTime(s / 10.0f); delay(30); }
    for (int i = 0; i < 40; i++) {             // ~4 s; prints raw touch value for tuning
      delay(100);
      if (i % 5 == 0) Serial.printf("touch delta %d\n", capDelta());
    }
    for (int s = 10; s >= 0; s--) { showTime(s / 10.0f); delay(30); }
    ledsOff();
  }
}

void loop() {
  // While plugged in and charging, stay awake so USB stays connected for uploading.
  if (charging()) { delay(1000); return; }

  // Wait for the finger to lift, clear the touch interrupt, then sleep until the next touch.
  for (int i = 0; i < 30 && capDelta() > CAP_THRESHOLD / 2; i++) delay(100);
  capClearInt();
  esp_deep_sleep_enable_gpio_wakeup(1ULL << PIN_TOUCH_INT, ESP_GPIO_WAKEUP_GPIO_LOW);
  Serial.println("sleeping");
  Serial.flush();
  esp_deep_sleep_start();
}
