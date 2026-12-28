// Pruebas de la lógica del dino: pio test -e native
#include <unity.h>

#include "dino_logic.h"

using namespace dino;

void setUp() {}
void tearDown() {}

static void test_sound_only_on_changes() {
  Monitor m(20, 60, 300);
  TEST_ASSERT_EQUAL(SOUND_NONE, m.update(true, -1));  // arranque en línea: sin sonido
  TEST_ASSERT_EQUAL(SOUND_NONE, m.update(true, -1));
  TEST_ASSERT_EQUAL(SOUND_OFFLINE, m.update(false, -1));
  TEST_ASSERT_EQUAL(SOUND_NONE, m.update(false, -1));
  TEST_ASSERT_EQUAL(SOUND_ONLINE, m.update(true, -1));
}

static void test_offline_at_start_warns() {
  Monitor m(20, 60, 300);
  TEST_ASSERT_EQUAL(SOUND_OFFLINE, m.update(false, -1));
}

static void test_low_battery_slows_polling_and_warns_once() {
  Monitor m(20, 60, 300);
  const int pcts[] = {80, 15, 10, 50, 12};
  const uint8_t expectedSound[] = {SOUND_NONE, SOUND_LOW_BATTERY, SOUND_NONE, SOUND_NONE,
                                   SOUND_LOW_BATTERY};
  const uint32_t expectedInterval[] = {60, 300, 300, 60, 300};
  for (int i = 0; i < 5; i++) {
    TEST_ASSERT_EQUAL(expectedSound[i], m.update(true, pcts[i]));
    TEST_ASSERT_EQUAL_UINT32(expectedInterval[i], m.nextInterval(pcts[i]));
  }
}

static void test_unknown_battery_keeps_normal_interval() {
  Monitor m(20, 60, 300);
  TEST_ASSERT_EQUAL(SOUND_NONE, m.update(true, -1));
  TEST_ASSERT_EQUAL_UINT32(60, m.nextInterval(-1));
}

static void test_battery_percent_curve() {
  TEST_ASSERT_EQUAL(-1, batteryPercent(0.4f));  // sensor sin conectar
  TEST_ASSERT_EQUAL(0, batteryPercent(3.2f));
  TEST_ASSERT_EQUAL(28, batteryPercent(3.70f));
  TEST_ASSERT_EQUAL(100, batteryPercent(4.25f));
  TEST_ASSERT_INT_WITHIN(1, 70, batteryPercent(3.95f));
  // Siempre crece con el voltaje
  int prev = 0;
  for (float v = 3.3f; v <= 4.2f; v += 0.01f) {
    int p = batteryPercent(v);
    TEST_ASSERT_TRUE(p >= prev);
    prev = p;
  }
}

static void test_mic_sample_conversion() {
  TEST_ASSERT_EQUAL_INT16(1, micSampleTo16(1 << 14, 14));
  TEST_ASSERT_EQUAL_INT16(32767, micSampleTo16(INT32_MAX, 14));
  TEST_ASSERT_EQUAL_INT16(-32768, micSampleTo16(INT32_MIN, 14));
}

int main() {
  UNITY_BEGIN();
  RUN_TEST(test_sound_only_on_changes);
  RUN_TEST(test_offline_at_start_warns);
  RUN_TEST(test_low_battery_slows_polling_and_warns_once);
  RUN_TEST(test_unknown_battery_keeps_normal_interval);
  RUN_TEST(test_battery_percent_curve);
  RUN_TEST(test_mic_sample_conversion);
  return UNITY_END();
}
