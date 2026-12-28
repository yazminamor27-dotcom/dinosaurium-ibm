#include "net.h"

#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <WiFiManager.h>

#include "config.h"
#include "root_ca.h"

namespace net {

static String portalName() {
  uint8_t mac[6];
  WiFi.macAddress(mac);
  char name[16];
  snprintf(name, sizeof(name), "Dino-%02X%02X", mac[4], mac[5]);
  return String(name);
}

bool begin() {
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);

  WiFiManager wm;
  wm.setConfigPortalTimeout(WIFI_PORTAL_TIMEOUT_S);
  wm.setTitle("Dinosaurium");
  String name = portalName();
  Serial.printf("[wifi] Conectando (si no hay red guardada, abre la red %s)\n", name.c_str());
  bool ok = wm.autoConnect(name.c_str());
  if (ok) {
    WiFi.setSleep(true);  // ahorro de energía entre consultas
    Serial.printf("[wifi] Conectado a %s, IP %s\n", WiFi.SSID().c_str(),
                  WiFi.localIP().toString().c_str());
  } else {
    Serial.println("[wifi] Sin WiFi: se reintentará solo");
  }
  return ok;
}

void forget() {
  WiFiManager wm;
  wm.resetSettings();
}

bool apiOnline() {
  if (WiFi.status() != WL_CONNECTED) return false;

  WiFiClientSecure client;
  client.setCACert(ROOT_CA);
  client.setTimeout(REQUEST_TIMEOUT_MS / 1000);

  HTTPClient http;
  http.setTimeout(REQUEST_TIMEOUT_MS);
  http.setUserAgent(USER_AGENT);
  if (!http.begin(client, API_URL "/status")) return false;
  http.addHeader("Accept", "application/json");

  int code = http.GET();
  bool ok = false;
  if (code == HTTP_CODE_OK) {
    JsonDocument doc;
    if (!deserializeJson(doc, http.getString())) ok = doc["status"] == "ok";
  } else {
    Serial.printf("[api] /status respondió %d\n", code);
  }
  http.end();
  return ok;
}

}  // namespace net
