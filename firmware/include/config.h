#pragma once
// Configuración del dino: pines, tiempos y API.
// Pines elegidos para la ESP32-S3 DevKitC-1 evitando los de arranque (0, 3, 45, 46),
// USB (19, 20), memoria (26-37) y el puerto serie (43, 44).

#include <stdint.h>

// --- API ---------------------------------------------------------------------
#define API_URL "https://dinosaurium-ibm-api.vercel.app"
#define USER_AGENT "dinosaurium-device/0.2 (esp32-s3)"
static const uint32_t REQUEST_TIMEOUT_MS = 10000;

// --- Tiempos (iguales al programa anterior de la Raspberry) ------------------
static const uint32_t POLL_INTERVAL_S = 60;          // consulta /status con batería normal
static const uint32_t LOW_BATTERY_INTERVAL_S = 300;  // con batería baja consulta menos
static const int LOW_BATTERY_PERCENT = 20;

// --- WiFi --------------------------------------------------------------------
// Sin WiFi guardado, el dino crea la red "Dino-XXXX" para configurarlo desde el celular.
static const uint32_t WIFI_PORTAL_TIMEOUT_S = 300;
// Mantener el botón presionado al encender este tiempo borra el WiFi guardado.
static const uint32_t WIFI_RESET_HOLD_MS = 5000;

// --- Amplificador MAX98357A (salida I2S) -------------------------------------
static const int AMP_BCLK_PIN = 15;
static const int AMP_LRC_PIN = 16;
static const int AMP_DIN_PIN = 7;
static const int AMP_SD_PIN = 17;  // apaga el amplificador cuando no suena; -1 si no se conecta

// --- Micrófono INMP441 (entrada I2S) -----------------------------------------
static const int MIC_SCK_PIN = 4;
static const int MIC_WS_PIN = 5;
static const int MIC_SD_PIN = 6;   // L/R del micrófono va a GND (canal izquierdo)
static const int MIC_GAIN_SHIFT = 14;  // menor = más volumen (16 = sin ganancia)

// --- Botón de la panza ---------------------------------------------------------
static const int BUTTON_PIN = 1;   // entre GPIO1 y GND (usa la resistencia interna)

// --- Batería -----------------------------------------------------------------
// Divisor de 2 resistencias de 100 kΩ entre B+ y GND; el punto medio va a GPIO2.
// -1 desactiva la medición.
static const int BATTERY_ADC_PIN = 2;
static const float BATTERY_DIVIDER = 2.0f;

// --- LED RGB de la placa -------------------------------------------------------
static const int RGB_LED_PIN = 48;  // DevKitC-1 v1.0 = 48, v1.1 = 38

// --- Audio -------------------------------------------------------------------
static const uint32_t SAMPLE_RATE = 16000;
static const uint32_t MAX_RECORD_S = 4;         // sin PSRAM
static const uint32_t MAX_RECORD_S_PSRAM = 10;  // con PSRAM (N16R8)
static const uint32_t MIN_RECORD_MS = 300;      // presiones más cortas se ignoran
