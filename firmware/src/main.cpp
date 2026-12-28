// Programa del dino (ESP32-S3).
//
// Qué hace hoy:
//  - Se conecta al WiFi (portal "Dino-XXXX" la primera vez).
//  - Consulta GET /status de la API cada 60 s y suena solo cuando cambia.
//  - Mide la batería; con batería baja avisa una vez y consulta cada 5 min.
//  - Botón de la panza: mientras se presiona escucha; al soltar repite lo que oyó
//    ("modo loro", para probar micrófono y bocina). El audio vive solo en RAM y se
//    borra al terminar: nunca se guarda ni se envía.

#include <Arduino.h>

#include "audio.h"
#include "config.h"
#include "dino_logic.h"
#include "net.h"

static dino::Monitor monitor(LOW_BATTERY_PERCENT, POLL_INTERVAL_S, LOW_BATTERY_INTERVAL_S);
static uint32_t nextCheckAt = 0;

// --- LED ---------------------------------------------------------------------
static void led(uint8_t r, uint8_t g, uint8_t b) {
  if (RGB_LED_PIN >= 0) neopixelWrite(RGB_LED_PIN, r, g, b);
}

// --- Batería -----------------------------------------------------------------
static int batteryPercent() {
  if (BATTERY_ADC_PIN < 0) return -1;
  uint32_t mv = 0;
  for (int i = 0; i < 16; i++) mv += analogReadMilliVolts(BATTERY_ADC_PIN);
  float volts = (mv / 16.0f) / 1000.0f * BATTERY_DIVIDER;
  return dino::batteryPercent(volts);
}

// --- Botón -------------------------------------------------------------------
static bool buttonDown() { return digitalRead(BUTTON_PIN) == LOW; }

static bool buttonHeldFor(uint32_t ms) {
  uint32_t start = millis();
  while (buttonDown()) {
    if (millis() - start >= ms) return true;
    delay(10);
  }
  return false;
}

static void playSounds(uint8_t sounds) {
  if (sounds & dino::SOUND_OFFLINE) audio::play("offline");
  if (sounds & dino::SOUND_ONLINE) audio::play("online");
  if (sounds & dino::SOUND_LOW_BATTERY) audio::play("low_battery");
}

static void talk() {
  const bool psram = psramFound();
  size_t maxSamples = (size_t)SAMPLE_RATE * (psram ? MAX_RECORD_S_PSRAM : MAX_RECORD_S);
  size_t bytes = maxSamples * sizeof(int16_t);
  int16_t* buf = (int16_t*)(psram ? ps_malloc(bytes) : malloc(bytes));
  if (!buf) {
    Serial.println("[voz] Sin memoria para escuchar");
    audio::play("offline");
    return;
  }

  audio::play("listening");
  led(40, 0, 0);
  uint32_t start = millis();
  size_t n = audio::record(buf, maxSamples, buttonDown);
  uint32_t held = millis() - start;
  led(0, 0, 0);

  if (held >= MIN_RECORD_MS) {
    Serial.printf("[voz] %u ms escuchados, repitiendo\n", (unsigned)held);
    led(0, 30, 0);
    audio::playSamples(buf, n);
    led(0, 0, 0);
  }
  memset(buf, 0, bytes);  // el audio no se guarda
  free(buf);
  while (buttonDown()) delay(10);  // si se llenó el espacio, espera a que suelte
}

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println("\n[dino] Dinosaurium iniciando");

  pinMode(BUTTON_PIN, INPUT_PULLUP);
  led(0, 0, 0);
  audio::begin();

  // Botón presionado al encender durante 5 s: borra el WiFi guardado.
  if (buttonDown() && buttonHeldFor(WIFI_RESET_HOLD_MS)) {
    Serial.println("[wifi] Borrando red guardada");
    net::forget();
    audio::play("wifi_reset");
    while (buttonDown()) delay(10);
  }

  led(0, 0, 40);  // azul: conectando o esperando configuración
  net::begin();
  led(0, 0, 0);
  audio::play("startup");
}

void loop() {
  if (buttonDown()) {
    delay(30);  // antirrebote
    if (buttonDown()) talk();
  }

  if ((int32_t)(millis() - nextCheckAt) >= 0) {
    bool online = net::apiOnline();
    int pct = batteryPercent();
    Serial.printf("[dino] API %s, batería %d%%\n", online ? "en línea" : "sin conexión", pct);
    playSounds(monitor.update(online, pct));
    nextCheckAt = millis() + monitor.nextInterval(pct) * 1000UL;
  }

  delay(20);
}
