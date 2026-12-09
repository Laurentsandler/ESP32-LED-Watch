// ESP32-LED-Watch firmware (ESP-IDF >= 5.2)
// Touch the case -> watch wakes, shows the time on the 8 RGB LEDs, goes back to deep sleep.
//   hour hand   = warm orange, minute hand = blue (8 positions, 45 min / 1.5 h each)
//   charging    = green "battery level" ring, low battery = red blink
#include <stdio.h>
#include <string.h>
#include <stdbool.h>
#include <time.h>
#include <sys/time.h>
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "driver/gpio.h"
#include "driver/i2c_master.h"
#include "esp_adc/adc_oneshot.h"
#include "esp_adc/adc_cali.h"
#include "esp_adc/adc_cali_scheme.h"
#include "esp_sleep.h"
#include "esp_log.h"
#include "led_strip.h"

static const char *TAG = "watch";

// ---- Pin map (see README) ----
#define PIN_LED_DIN   21   // U0TXD -> F1 DIN (WS2812-protocol chain F1..F8)
#define PIN_LED_EN    10   // high = LED power on (Q2/Q1 high-side switch)
#define PIN_SDA        2
#define PIN_SCL        8
#define PIN_TOUCH_INT  3   // CAP1203 ALERT#, active low, 100k pull-up
#define PIN_RTC_INT    5   // RV-3032 INT#, active low
#define PIN_CHRG      20   // TP4054 CHRG#, low = charging
#define VBAT_ADC_CH   ADC_CHANNEL_4   // GPIO4, 1M/1M divider
#define NUM_LEDS       8
#define LED_BRIGHT    40   // 0-255, keep low for battery life

// ---- I2C addresses ----
#define RV3032_ADDR 0x51
#define CAP1203_ADDR 0x28

// ---- Touch tuning (CAP1203). Adjust after watching the "touch delta" log. ----
#define CAP_SENSITIVITY 0x2F   // reg 0x1F: DELTA_SENSE bits 6:4 (0x0F=128x most sensitive ... 0x7F=1x)
#define CAP_THRESHOLD   0x40   // reg 0x30: touch threshold on CS1 (default 0x40)

static i2c_master_dev_handle_t rtc_dev, cap_dev;
static led_strip_handle_t strip;

// -------------------- I2C helpers --------------------
static esp_err_t reg_write(i2c_master_dev_handle_t d, uint8_t reg, const uint8_t *v, size_t n) {
    uint8_t buf[16]; buf[0] = reg; memcpy(buf + 1, v, n);
    return i2c_master_transmit(d, buf, n + 1, 100);
}
static esp_err_t reg_write1(i2c_master_dev_handle_t d, uint8_t reg, uint8_t v) { return reg_write(d, reg, &v, 1); }
static esp_err_t reg_read(i2c_master_dev_handle_t d, uint8_t reg, uint8_t *v, size_t n) {
    return i2c_master_transmit_receive(d, &reg, 1, v, n, 100);
}
static uint8_t bcd2bin(uint8_t b) { return (b >> 4) * 10 + (b & 0x0F); }
static uint8_t bin2bcd(uint8_t b) { return ((b / 10) << 4) | (b % 10); }

static void i2c_init(void) {
    i2c_master_bus_config_t bc = { .i2c_port = 0, .sda_io_num = PIN_SDA, .scl_io_num = PIN_SCL,
        .clk_source = I2C_CLK_SRC_DEFAULT, .glitch_ignore_cnt = 7 };   // external 10k pull-ups on board
    i2c_master_bus_handle_t bus;
    ESP_ERROR_CHECK(i2c_new_master_bus(&bc, &bus));
    i2c_device_config_t rc = { .dev_addr_length = I2C_ADDR_BIT_LEN_7, .device_address = RV3032_ADDR, .scl_speed_hz = 400000 };
    i2c_device_config_t cc = { .dev_addr_length = I2C_ADDR_BIT_LEN_7, .device_address = CAP1203_ADDR, .scl_speed_hz = 400000 };
    ESP_ERROR_CHECK(i2c_master_bus_add_device(bus, &rc, &rtc_dev));
    ESP_ERROR_CHECK(i2c_master_bus_add_device(bus, &cc, &cap_dev));
}

// -------------------- RV-3032 RTC (TCXO, +-2.5 ppm) --------------------
// Its CLKOUT (32.768 kHz, on by default) drives the ESP32's RTC slow clock
// (CONFIG_RTC_CLK_SRC_EXT_OSC), so time stays accurate in deep sleep without Wi-Fi.
static int month_from_str(const char *m) {
    const char *ms = "JanFebMarAprMayJunJulAugSepOctNovDec";
    return (strstr(ms, m) - ms) / 3 + 1;
}
static void rtc_init_and_sync(void) {
    uint8_t status = 0;
    if (reg_read(rtc_dev, 0x0D, &status, 1) != ESP_OK) { ESP_LOGE(TAG, "RV-3032 not found"); return; }
    if (status & 0x03) {   // PORF / VLF -> time invalid, set from build time
        char mon[4]; int d, y, h, mi, s;
        sscanf(__DATE__, "%3s %d %d", mon, &d, &y); sscanf(__TIME__, "%d:%d:%d", &h, &mi, &s);
        uint8_t t[7] = { bin2bcd(s), bin2bcd(mi), bin2bcd(h), 1, bin2bcd(d), bin2bcd(month_from_str(mon)), bin2bcd(y % 100) };
        reg_write(rtc_dev, 0x01, t, 7);
        reg_write1(rtc_dev, 0x0D, 0x00);
        ESP_LOGW(TAG, "RTC was reset, set to build time %s %s", __DATE__, __TIME__);
    }
    uint8_t t[7];
    if (reg_read(rtc_dev, 0x01, t, 7) == ESP_OK) {
        struct tm tm = { .tm_sec = bcd2bin(t[0] & 0x7F), .tm_min = bcd2bin(t[1] & 0x7F), .tm_hour = bcd2bin(t[2] & 0x3F),
                         .tm_mday = bcd2bin(t[4]), .tm_mon = bcd2bin(t[5]) - 1, .tm_year = bcd2bin(t[6]) + 100 };
        struct timeval tv = { .tv_sec = mktime(&tm) };
        settimeofday(&tv, NULL);
    }
}

// -------------------- CAP1203 touch --------------------
static void cap_init(void) {
    uint8_t id = 0;
    if (reg_read(cap_dev, 0xFD, &id, 1) != ESP_OK || id != 0x6D) { ESP_LOGE(TAG, "CAP1203 not found (id 0x%02X)", id); return; }
    reg_write1(cap_dev, 0x21, 0x01);            // enable CS1 only (CS2/CS3 unconnected)
    reg_write1(cap_dev, 0x27, 0x01);            // interrupt on CS1
    reg_write1(cap_dev, 0x28, 0x00);            // no repeat interrupts while held
    reg_write1(cap_dev, 0x1F, CAP_SENSITIVITY);
    reg_write1(cap_dev, 0x30, CAP_THRESHOLD);
}
static void cap_clear_int(void) {
    uint8_t mc;
    if (reg_read(cap_dev, 0x00, &mc, 1) == ESP_OK) reg_write1(cap_dev, 0x00, mc & ~0x01);
}
static int8_t cap_delta(void) { uint8_t v = 0; reg_read(cap_dev, 0x10, &v, 1); return (int8_t)v; }

// -------------------- Battery --------------------
static int vbat_mv(void) {
    adc_oneshot_unit_handle_t adc; adc_oneshot_unit_init_cfg_t uc = { .unit_id = ADC_UNIT_1 };
    adc_oneshot_new_unit(&uc, &adc);
    adc_oneshot_chan_cfg_t cc = { .atten = ADC_ATTEN_DB_12, .bitwidth = ADC_BITWIDTH_DEFAULT };
    adc_oneshot_config_channel(adc, VBAT_ADC_CH, &cc);
    adc_cali_handle_t cal = NULL;
    adc_cali_curve_fitting_config_t kc = { .unit_id = ADC_UNIT_1, .atten = ADC_ATTEN_DB_12, .bitwidth = ADC_BITWIDTH_DEFAULT };
    adc_cali_create_scheme_curve_fitting(&kc, &cal);
    int sum = 0, raw, mv;
    for (int i = 0; i < 8; i++) { adc_oneshot_read(adc, VBAT_ADC_CH, &raw); adc_cali_raw_to_voltage(cal, raw, &mv); sum += mv; }
    adc_oneshot_del_unit(adc);
    return sum / 8 * 2;   // 1M/1M divider
}

// -------------------- LEDs --------------------
static void leds_on(void) {
    gpio_set_level(PIN_LED_EN, 1);
    vTaskDelay(pdMS_TO_TICKS(5));
    led_strip_config_t sc = { .strip_gpio_num = PIN_LED_DIN, .max_leds = NUM_LEDS, .led_model = LED_MODEL_WS2812 };
    led_strip_rmt_config_t rc = { .clk_src = RMT_CLK_SRC_DEFAULT, .resolution_hz = 10 * 1000 * 1000 };
    ESP_ERROR_CHECK(led_strip_new_rmt_device(&sc, &rc, &strip));
}
static void leds_off(void) {
    if (strip) { led_strip_clear(strip); led_strip_del(strip); strip = NULL; }
    gpio_set_level(PIN_LED_EN, 0);   // VLED fully cut -> 0 uA
}
// LED index for a clock position 0..7 (0 = 12 o'clock, clockwise).
// Board chain: F1 = 3 o'clock, then counter-clockwise every 45 deg (F3 = 12, F5 = 9, F7 = 6).
static int pos_to_led(int pos) { return ((2 - pos) % 8 + 8) % 8; }

static void show_time(float scale) {
    time_t now = time(NULL); struct tm t; localtime_r(&now, &t);
    int hpos = (int)(((t.tm_hour % 12) + t.tm_min / 60.0f) * 8 / 12 + 0.5f) % 8;
    int mpos = (int)((t.tm_min + t.tm_sec / 60.0f) * 8 / 60 + 0.5f) % 8;
    led_strip_clear(strip);
    uint8_t b = (uint8_t)(LED_BRIGHT * scale);
    led_strip_set_pixel(strip, pos_to_led(mpos), 0, b / 3, b);
    if (hpos == mpos) led_strip_set_pixel(strip, pos_to_led(hpos), b, b / 4, b);   // overlap = purple-ish
    else led_strip_set_pixel(strip, pos_to_led(hpos), b, b / 4, 0);
    led_strip_refresh(strip);
}
static void show_battery(int mv) {
    int lit = (mv - 3400) * 8 / (4200 - 3400); if (lit < 1) lit = 1; if (lit > 8) lit = 8;
    for (int k = 0; k < 2; k++) for (int s = 0; s <= 20; s++) {   // two green "breaths"
        float f = s <= 10 ? s / 10.0f : (20 - s) / 10.0f;
        led_strip_clear(strip);
        for (int p = 0; p < lit; p++) led_strip_set_pixel(strip, pos_to_led(p), 0, (uint8_t)(LED_BRIGHT * f), 0);
        led_strip_refresh(strip); vTaskDelay(pdMS_TO_TICKS(40));
    }
}

// -------------------- Main --------------------
void app_main(void) {
    gpio_config_t out = { .pin_bit_mask = 1ULL << PIN_LED_EN, .mode = GPIO_MODE_OUTPUT };
    gpio_config(&out);
    gpio_set_level(PIN_LED_EN, 0);
    gpio_config_t in = { .pin_bit_mask = (1ULL << PIN_CHRG) | (1ULL << PIN_TOUCH_INT) | (1ULL << PIN_RTC_INT),
                         .mode = GPIO_MODE_INPUT, .pull_up_en = GPIO_PULLUP_ENABLE };
    gpio_config(&in);

    i2c_init();
    rtc_init_and_sync();
    cap_init();

    int mv = vbat_mv();
    bool charging = gpio_get_level(PIN_CHRG) == 0;
    ESP_LOGI(TAG, "wake cause %d, vbat %d mV, charging %d, touch delta %d",
             esp_sleep_get_wakeup_cause(), mv, charging, cap_delta());

    if (mv > 3450 || charging) {   // XL-1615 LEDs need ~3.5 V
        leds_on();
        if (charging) show_battery(mv);
        for (int s = 0; s <= 10; s++) { show_time(s / 10.0f); vTaskDelay(pdMS_TO_TICKS(30)); }   // fade in
        for (int i = 0; i < 40; i++) {   // ~4 s, print raw delta for touch tuning
            vTaskDelay(pdMS_TO_TICKS(100));
            if (i % 5 == 0) ESP_LOGI(TAG, "touch delta %d", cap_delta());
        }
        for (int s = 10; s >= 0; s--) { show_time(s / 10.0f); vTaskDelay(pdMS_TO_TICKS(30)); }  // fade out
        leds_off();
    } else {
        ESP_LOGW(TAG, "battery low, LEDs disabled");
    }

    // Wait for finger release, clear touch interrupt, then deep sleep until next touch / RTC alarm.
    for (int i = 0; i < 30 && cap_delta() > CAP_THRESHOLD / 2; i++) vTaskDelay(pdMS_TO_TICKS(100));
    cap_clear_int();
    ESP_ERROR_CHECK(esp_deep_sleep_enable_gpio_wakeup((1ULL << PIN_TOUCH_INT) | (1ULL << PIN_RTC_INT), ESP_GPIO_WAKEUP_GPIO_LOW));
    ESP_LOGI(TAG, "sleeping");
    esp_deep_sleep_start();
}
