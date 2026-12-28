#pragma once
// WiFi (con portal de configuración) y consultas a la API.

namespace net {

// Conecta al WiFi guardado; si no hay, abre la red "Dino-XXXX" para configurarlo.
// Devuelve true si quedó conectado.
bool begin();
// Borra la red WiFi guardada (el siguiente arranque abre el portal).
void forget();
// true si GET /status responde {"status": "ok"}.
bool apiOnline();

}  // namespace net
