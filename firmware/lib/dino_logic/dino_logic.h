#pragma once
// Lógica pura del dino (sin hardware), para poder probarla en la computadora.

#include <stdint.h>

namespace dino {

// Sonidos que puede pedir el monitor (se combinan como banderas).
enum Sound : uint8_t {
  SOUND_NONE = 0,
  SOUND_ONLINE = 1 << 0,
  SOUND_OFFLINE = 1 << 1,
  SOUND_LOW_BATTERY = 1 << 2,
};

// Porcentaje aproximado de una LiPo de 1 celda según su voltaje (en reposo).
// Devuelve -1 si el voltaje no tiene sentido (sensor no conectado).
inline int batteryPercent(float volts) {
  if (volts < 2.5f || volts > 4.5f) return -1;
  static const float V[] = {3.30f, 3.50f, 3.60f, 3.70f, 3.80f, 3.90f, 4.00f, 4.10f, 4.20f};
  static const int P[] = {0, 6, 15, 28, 45, 62, 78, 90, 100};
  const int n = sizeof(V) / sizeof(V[0]);
  if (volts <= V[0]) return 0;
  if (volts >= V[n - 1]) return 100;
  for (int i = 1; i < n; i++) {
    if (volts <= V[i]) {
      float t = (volts - V[i - 1]) / (V[i] - V[i - 1]);
      return (int)(P[i - 1] + t * (P[i] - P[i - 1]) + 0.5f);
    }
  }
  return 100;
}

// Decide qué sonidos tocar en cada consulta: solo en cambios, para ahorrar batería.
class Monitor {
 public:
  Monitor(int lowPercent, uint32_t normalInterval, uint32_t lowInterval)
      : lowPercent_(lowPercent), normal_(normalInterval), low_(lowInterval) {}

  // online: si la API respondió bien. pct: batería (-1 = desconocida).
  uint8_t update(bool online, int pct) {
    uint8_t sounds = SOUND_NONE;
    int now = online ? 1 : 0;
    if (now != online_) {
      // Al arrancar no suena "en línea" (ya sonó el saludo), pero sí "sin conexión".
      if (online_ != -1 || !online) sounds |= online ? SOUND_ONLINE : SOUND_OFFLINE;
      online_ = now;
    }
    if (pct >= 0) {
      bool isLow = pct <= lowPercent_;
      if (isLow && !lowWarned_) sounds |= SOUND_LOW_BATTERY;
      lowWarned_ = isLow;
    }
    return sounds;
  }

  // Segundos hasta la siguiente consulta.
  uint32_t nextInterval(int pct) const {
    return (pct >= 0 && pct <= lowPercent_) ? low_ : normal_;
  }

 private:
  int lowPercent_;
  uint32_t normal_;
  uint32_t low_;
  int online_ = -1;  // -1 = todavía no se sabe
  bool lowWarned_ = false;
};

// Convierte una muestra de 32 bits del INMP441 a 16 bits con ganancia y sin saturar.
inline int16_t micSampleTo16(int32_t raw, int shift) {
  int32_t v = raw >> shift;
  if (v > 32767) return 32767;
  if (v < -32768) return -32768;
  return (int16_t)v;
}

}  // namespace dino
