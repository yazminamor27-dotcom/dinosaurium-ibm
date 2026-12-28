#pragma once
// Audio del dino: bocina por el amplificador MAX98357A y micrófono INMP441 (ambos I2S).

#include <Arduino.h>

namespace audio {

bool begin();
// Tono con subida y bajada suaves (sin clics). volume de 0 a 1.
void tone(float frequency, uint32_t ms, float volume = 0.4f);
// Sonidos del dino: "startup", "online", "offline", "low_battery", "listening", "wifi_reset".
void play(const char* name);

// Graba mientras keepRecording() devuelva true, hasta maxSamples.
// Devuelve cuántas muestras quedaron en buffer.
size_t record(int16_t* buffer, size_t maxSamples, bool (*keepRecording)());
void playSamples(const int16_t* samples, size_t count);

}  // namespace audio
