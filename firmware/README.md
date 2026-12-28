# firmware/: programa del dino (ESP32-S3)

Programa que corre en la **ESP32-S3 DevKitC-1** dentro del dino, alimentado con batería LiPo. Está hecho con PlatformIO y el framework Arduino.

## Qué hace hoy

- **WiFi.** La primera vez (o si no encuentra su red) el dino crea una red WiFi llamada `Dino-XXXX`.
  1. Conéctate a esa red desde el celular.
  2. Se abre una página donde se elige el WiFi de la casa y se escribe su contraseña.
  3. Esa red queda guardada en el dino.
- **Estado de la API.** Consulta `GET /status` cada 60 s por HTTPS, validando el certificado. **Suena solo cuando algo cambia**: se pierde o regresa la conexión.
- **Batería.**
  - Mide el voltaje de la LiPo.
  - Con 20 % o menos avisa **una vez** y consulta cada 5 min para ahorrar.
- **Botón de la panza ("modo loro").**
  - Mientras se presiona, el dino escucha (hasta 4 s, o 10 s con PSRAM).
  - Al soltar, repite lo que oyó. Sirve para probar el micrófono y la bocina.
  - El audio vive solo en la memoria RAM y se borra al terminar: **nunca se guarda ni se envía**.
  - Cuando el backend tenga voz e IA, aquí se enviará la pregunta en vez de repetirla.
- **Borrar el WiFi.** Mantén el botón presionado **5 s al encender**. Suena un tono que baja; en el siguiente arranque se abre el portal.
- **LED RGB de la placa.**
  - Azul: conectando o esperando configuración.
  - Rojo: escuchando.
  - Verde: repitiendo.

| Sonido | Cuándo |
|---|---|
| Tres notas que suben | Encendido |
| Agudo corto | La API regresó |
| Grave largo | Sin conexión a la API |
| Dos graves | Batería baja |
| "Bip" corto | Empieza a escuchar |

## Conexiones

> **Antes de conectar:** ajusta el elevador MT3608 a **5.0 V** con el multímetro y el tornillito azul. De fábrica puede dar 12 V o más y quemaría la ESP32.

| De | A (ESP32-S3) | Nota |
|---|---|---|
| **Micrófono INMP441** VDD | 3V3 | |
| INMP441 GND | GND | |
| INMP441 L/R | GND | Canal izquierdo |
| INMP441 SCK | GPIO 4 | |
| INMP441 WS | GPIO 5 | |
| INMP441 SD | GPIO 6 | |
| **Amplificador MAX98357A** VIN | 5V | |
| MAX98357A GND | GND | |
| MAX98357A BCLK | GPIO 15 | |
| MAX98357A LRC | GPIO 16 | |
| MAX98357A DIN | GPIO 7 | |
| MAX98357A SD | GPIO 17 | Apaga el amplificador en silencio para ahorrar batería. Opcional |
| Bocina + / − | Bornes + / − del MAX98357A | Nunca directo a la ESP32 |
| **Botón** (un lado) | GPIO 1 | |
| Botón (otro lado) | GND | |
| **Batería:** divisor de dos resistencias de 100 kΩ | Punto medio a GPIO 2 | Una resistencia de B+ al punto medio y otra del punto medio a GND |

**Energía.** El camino es:

1. LiPo (rojo +, negro −) a los bornes **B+ / B−** del TP4056.
2. **OUT+ / OUT−** del TP4056 al **interruptor**.
3. Del interruptor a **VIN+ / VIN−** del MT3608.
4. **VOUT+ / VOUT−** del MT3608 (ya en 5 V) a **5V / GND** de la ESP32 y del amplificador.

Otras notas de energía:

- El cable **amarillo** de la batería es un sensor de temperatura: no se usa, aíslalo con cinta.
- La batería se carga por el **USB-C del TP4056**.
- **No conectes el USB de la ESP32 mientras el dino está prendido con batería** (dos fuentes de 5 V al mismo tiempo). Para programarla, apaga el interruptor.

Los pines están en `include/config.h`. Evitan los pines de arranque (0, 3, 45, 46), USB (19, 20), memoria (26–37) y el puerto serie (43, 44).

## Cómo subir el programa

1. Instala **VS Code** y la extensión **PlatformIO IDE**. También se puede con la terminal: `pip install platformio`.
2. Conecta la ESP32 a la Mac por el puerto USB-C marcado **UART** (o COM).
3. En esta carpeta:
   ```bash
   pio run -t upload              # compila y sube (entorno dino-n16r8, la placa del dino)
   pio device monitor             # ve los mensajes del dino (Ctrl+C para salir)
   ```
   - La placa del dino es la **N16R8** (confirmado 2026-12-28) y ese es el entorno por defecto. Para otra DevKitC-1 sin PSRAM usa `-e dino`.
   - Si no sube, mantén presionado **BOOT**, presiona y suelta **RST**, y luego suelta BOOT.

## Pruebas

La lógica que no depende del hardware está en `lib/dino_logic/`:

- cuándo sonar;
- cada cuánto consultar;
- el porcentaje de batería;
- la conversión del micrófono.

Se prueba en la computadora, igual que en CI:

```bash
pio test -e native
```

## Ajustes comunes (`include/config.h`)

| Constante | Para qué |
|---|---|
| `API_URL` | Dirección de la API |
| `POLL_INTERVAL_S` / `LOW_BATTERY_INTERVAL_S` | Cada cuánto consulta (más alto = más batería) |
| `MIC_GAIN_SHIFT` | Volumen del micrófono: **menor = más fuerte** (13 o 12 si se oye bajito) |
| `BATTERY_ADC_PIN` | `-1` si todavía no se pone el divisor de la batería |
| `RGB_LED_PIN` | 48 en la placa v1.0, 38 en la v1.1 |

`include/root_ca.h` trae los certificados raíz públicos para validar HTTPS: GTS Root R1, que usa Vercel hoy, e ISRG Root X1, de Let's Encrypt. Si algún día la API cambia de proveedor y `/status` deja de responder, revisa este archivo.
