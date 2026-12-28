#include "audio.h"

#include <driver/i2s.h>
#include <math.h>
#include <string.h>

#include "config.h"
#include "dino_logic.h"

namespace audio {

static const i2s_port_t SPEAKER_PORT = I2S_NUM_1;
static const i2s_port_t MIC_PORT = I2S_NUM_0;
static const size_t CHUNK = 256;  // muestras por bloque

static bool ready = false;

static void ampEnable(bool on) {
  if (AMP_SD_PIN < 0) return;
  digitalWrite(AMP_SD_PIN, on ? HIGH : LOW);
  if (on) delay(5);  // el amplificador tarda unos ms en despertar
}

static bool beginSpeaker() {
  i2s_config_t cfg = {};
  cfg.mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_TX);
  cfg.sample_rate = SAMPLE_RATE;
  cfg.bits_per_sample = I2S_BITS_PER_SAMPLE_16BIT;
  cfg.channel_format = I2S_CHANNEL_FMT_RIGHT_LEFT;  // misma muestra en ambos canales
  cfg.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  cfg.intr_alloc_flags = ESP_INTR_FLAG_LEVEL1;
  cfg.dma_buf_count = 8;
  cfg.dma_buf_len = CHUNK;
  cfg.tx_desc_auto_clear = true;  // silencio si no hay datos (evita zumbidos)

  i2s_pin_config_t pins = {};
  pins.mck_io_num = I2S_PIN_NO_CHANGE;
  pins.bck_io_num = AMP_BCLK_PIN;
  pins.ws_io_num = AMP_LRC_PIN;
  pins.data_out_num = AMP_DIN_PIN;
  pins.data_in_num = I2S_PIN_NO_CHANGE;

  if (i2s_driver_install(SPEAKER_PORT, &cfg, 0, nullptr) != ESP_OK) return false;
  return i2s_set_pin(SPEAKER_PORT, &pins) == ESP_OK;
}

static bool beginMic() {
  i2s_config_t cfg = {};
  cfg.mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX);
  cfg.sample_rate = SAMPLE_RATE;
  cfg.bits_per_sample = I2S_BITS_PER_SAMPLE_32BIT;  // el INMP441 entrega 24 bits en 32
  cfg.channel_format = I2S_CHANNEL_FMT_ONLY_LEFT;   // L/R del micrófono a GND
  cfg.communication_format = I2S_COMM_FORMAT_STAND_I2S;
  cfg.intr_alloc_flags = ESP_INTR_FLAG_LEVEL1;
  cfg.dma_buf_count = 8;
  cfg.dma_buf_len = CHUNK;

  i2s_pin_config_t pins = {};
  pins.mck_io_num = I2S_PIN_NO_CHANGE;
  pins.bck_io_num = MIC_SCK_PIN;
  pins.ws_io_num = MIC_WS_PIN;
  pins.data_out_num = I2S_PIN_NO_CHANGE;
  pins.data_in_num = MIC_SD_PIN;

  if (i2s_driver_install(MIC_PORT, &cfg, 0, nullptr) != ESP_OK) return false;
  if (i2s_set_pin(MIC_PORT, &pins) != ESP_OK) return false;
  i2s_stop(MIC_PORT);  // solo escucha cuando se presiona el botón
  return true;
}

bool begin() {
  if (AMP_SD_PIN >= 0) pinMode(AMP_SD_PIN, OUTPUT);
  ampEnable(false);
  bool speaker = beginSpeaker();
  bool mic = beginMic();
  if (!speaker) Serial.println("[audio] No se pudo iniciar la bocina (I2S)");
  if (!mic) Serial.println("[audio] No se pudo iniciar el micrófono (I2S)");
  ready = speaker;
  return speaker && mic;
}

static void writeMono(const int16_t* samples, size_t count) {
  int16_t stereo[CHUNK * 2];
  size_t done = 0;
  while (done < count) {
    size_t n = min(CHUNK, count - done);
    for (size_t i = 0; i < n; i++) stereo[2 * i] = stereo[2 * i + 1] = samples[done + i];
    size_t written;
    i2s_write(SPEAKER_PORT, stereo, n * 2 * sizeof(int16_t), &written, portMAX_DELAY);
    done += n;
  }
}

static void flushSilence() {
  int16_t zeros[CHUNK] = {};
  for (int i = 0; i < 4; i++) writeMono(zeros, CHUNK);  // vacía el DMA antes de apagar
}

void tone(float frequency, uint32_t ms, float volume) {
  if (!ready) return;
  ampEnable(true);
  const size_t total = (size_t)SAMPLE_RATE * ms / 1000;
  const size_t fade = SAMPLE_RATE / 100;  // 10 ms
  int16_t buf[CHUNK];
  size_t i = 0;
  while (i < total) {
    size_t n = min(CHUNK, total - i);
    for (size_t k = 0; k < n; k++, i++) {
      float env = min(1.0f, min((float)i / fade, (float)(total - i) / fade));
      buf[k] = (int16_t)(volume * env * 32767.0f * sinf(2.0f * PI * frequency * i / SAMPLE_RATE));
    }
    writeMono(buf, n);
  }
  flushSilence();
  ampEnable(false);
}

void play(const char* name) {
  if (strcmp(name, "startup") == 0) {
    tone(523, 120); tone(659, 120); tone(784, 180);
  } else if (strcmp(name, "online") == 0) {
    tone(880, 200);
  } else if (strcmp(name, "offline") == 0) {
    tone(330, 500);
  } else if (strcmp(name, "low_battery") == 0) {
    tone(220, 300); tone(196, 450);
  } else if (strcmp(name, "listening") == 0) {
    tone(988, 80, 0.3f);
  } else if (strcmp(name, "wifi_reset") == 0) {
    tone(784, 150); tone(523, 150); tone(392, 300);
  } else {
    tone(440, 200);
  }
}

size_t record(int16_t* buffer, size_t maxSamples, bool (*keepRecording)()) {
  i2s_start(MIC_PORT);
  int32_t raw[CHUNK];
  size_t bytes;
  // Descarta ~100 ms: el micrófono tarda en estabilizarse al despertar.
  for (int i = 0; i < 6; i++) i2s_read(MIC_PORT, raw, sizeof(raw), &bytes, portMAX_DELAY);

  size_t count = 0;
  int32_t dc = 0;  // quita el desplazamiento de continua del micrófono
  while (count < maxSamples && keepRecording()) {
    i2s_read(MIC_PORT, raw, sizeof(raw), &bytes, portMAX_DELAY);
    size_t n = bytes / sizeof(int32_t);
    for (size_t i = 0; i < n && count < maxSamples; i++) {
      int16_t s = dino::micSampleTo16(raw[i], MIC_GAIN_SHIFT);
      dc += (s - dc) >> 6;
      int32_t v = s - dc;
      buffer[count++] = (int16_t)constrain(v, -32768, 32767);
    }
  }
  i2s_stop(MIC_PORT);
  return count;
}

void playSamples(const int16_t* samples, size_t count) {
  if (!ready || count == 0) return;
  ampEnable(true);
  writeMono(samples, count);
  flushSilence();
  ampEnable(false);
}

}  // namespace audio
