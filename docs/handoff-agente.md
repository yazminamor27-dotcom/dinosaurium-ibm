# Handoff para un agente: Dinosaurium IBM (hardware y firmware)

> Pásale este archivo completo a un agente (Claude Code u otro) para que continúe sin más contexto.
> Estado al **2026-12-29**. Si algo aquí contradice al repositorio, manda el repositorio (`recovery.md`).

## 1. Qué es el proyecto

Un **dinosaurio de juguete** reacondicionado que platica con un niño, más un **panel web para papás**. El panel muestra resúmenes y avisa solo cuando algo preocupa; no sirve para espiar al niño.

- Repositorio (público): https://github.com/yazminamor27-dotcom/dinosaurium-ibm
- Web: https://dinosaurium-ibm.vercel.app
- API: https://dinosaurium-ibm-api.vercel.app (el dino consulta `GET /status`)
- Personas: **Yazmin**, dueña del repo, y **Carlos**, que pidió el cambio a ESP32 y trabaja desde una PC con Windows.
- Idioma: se habla en **español** y con pasos muy concretos. Quien arma el hardware está aprendiendo electrónica: explica qué hacer físicamente, un paso a la vez, y pide foto antes de conectar la corriente.

## 2. Lee primero (en este orden)

1. `CLAUDE.md`: reglas del repo y checks antes de subir.
2. `recovery.md`: contexto completo, pendientes y bitácora. **Se actualiza en el mismo commit que cada cambio.**
3. `firmware/PRUEBAS.md`: plan de pruebas por fases (0 a 10) y tabla de resultados.
4. `firmware/README.md`: conexiones y cómo subir el programa.
5. `firmware/include/config.h`: pines y constantes.
6. `docs/traspaso-hardware.pdf` (fuente `docs/traspaso-hardware.html`): resumen para humanos del hardware y el firmware.

## 3. Hardware

| Pieza | Notas |
|---|---|
| **ESP32-S3 DevKitC-1 N16R8** | 16 MB de flash y 8 MB de PSRAM octal: los GPIO 35-37 no se pueden usar. Tiene 2 USB-C; para subir el programa se usa el de **UART/COM**. LED RGB en el GPIO 48 (38 en la v1.1). |
| **MAX98357A** | Amplificador I2S (se compraron 2). |
| **INMP441** | Micrófono I2S. **VDD va a 3V3, nunca a 5V.** |
| Bocina | Conector blanco de 2 pines: rojo es +, negro es −. |
| LiPo 3.7 V 1200 mAh, TP4056 USB-C, MT3608, interruptor | Para la fase 6. Ajustar el MT3608 a **5.0 V antes** de conectarle algo. El cable amarillo (termistor) de la batería se aísla. |
| **Falta comprar** | 2 resistencias de 100 kΩ, conector de batería compatible, adaptador USB-C a USB-A. |

Pines (no cambiarlos sin avisar; ya evitan los de arranque, USB, PSRAM y serie):

| Pieza | Conexiones a la ESP32 |
|---|---|
| Amplificador | Vin a 5V · GND a GND · LRC a 16 · BCLK a 15 · DIN a 7 · SD a 17 · GAIN sin conectar |
| Micrófono | VDD a **3V3** · GND a GND · L/R a GND · SCK a 4 · WS a 5 · SD a 6 |
| Botón | GPIO 1 a GND (INPUT_PULLUP) |
| Batería | GPIO 2, con un divisor de 100k/100k desde B+ |

Energía final: LiPo → TP4056 (B+/B−) → OUT → interruptor → MT3608 (5.0 V) → pin 5V de la ESP32 y Vin del amplificador. **Nunca conectar el USB de la ESP32 mientras está encendida con la batería.**

## 4. Firmware (`firmware/`)

- **PlatformIO + Arduino:** espressif32@6.9.0 (core 2.x), con la API heredada `driver/i2s.h`. I2S1 es la salida al amplificador; I2S0 es la entrada del micrófono (muestras de 32 bits, ONLY_LEFT).
- **Librerías:** WiFiManager 2.0.17 (portal "Dino-XXXX") y ArduinoJson 7.2.1. HTTPS con `WiFiClientSecure` y los certificados raíz de `include/root_ca.h` (GTS Root R1 e ISRG Root X1).
- **Entornos:** `dino-n16r8` (por defecto, con PSRAM), `dino` (cualquier S3) y `native` (pruebas con Unity).
- **Archivos:**
  - `src/main.cpp`: arranque, ciclo, LED, botón y modo loro.
  - `src/net.cpp`: WiFi y consulta a `/status`.
  - `src/audio.cpp`: tonos, grabación y reproducción.
  - `lib/dino_logic/`: lógica pura (batería, cuándo sonar, intervalos), probada en `test/test_logic/` con 6 pruebas.
- **Comportamiento:**
  - Al arrancar se conecta al WiFi (o abre el portal hasta 300 s) y luego suenan **tres notas que suben**.
  - Consulta `/status` cada 60 s y **suena solo cuando cambia el estado**: un agudo corto si vuelve a estar en línea, un grave largo si se queda sin conexión.
  - Con batería al 20 % o menos avisa una vez (dos tonos graves) y consulta cada 300 s. Sin divisor, la batería marca `-1%`.
  - **Modo loro:** mientras el botón está presionado graba (bip, LED rojo, hasta 10 s con PSRAM). Al soltar reproduce lo grabado (LED verde). Las presiones de menos de 300 ms se ignoran.
  - El audio vive solo en RAM; se borra y libera, y **nunca se guarda ni se envía**.
  - Si el botón está presionado durante 5 s al arrancar, se borra el WiFi (suenan tres notas que bajan).
- **Mensajes del monitor serie (115200):** `[dino] Dinosaurium iniciando`, `[wifi] Conectado ...` y `[dino] API en línea, batería -1%`.

Comandos (en `firmware/`):

```
pio run -t upload        # sube dino-n16r8
pio device monitor
pio test -e native
```

Si no sube: mantener BOOT, presionar y soltar RST, soltar BOOT y volver a intentar. En Windows, el puerto COM sale en el Administrador de dispositivos; si la placa sale como desconocida, puede necesitar el driver CP210x o CH340.

## 5. Estado de las pruebas (`firmware/PRUEBAS.md`)

| Fase | Estado |
|---|---|
| 1. ESP32 + WiFi | **Pasó** (programa subido desde la PC de Carlos) |
| 2. Soldar pines | **Pasó** |
| 3. Bocina | **Pasó** (suenan las tres notas) |
| 4. Micrófono y modo loro | **SIGUIENTE** |
| 5 a 10 | Pendientes: sin conexión, batería y elevador, autonomía, botón original, acomodo, versión soldada |

Armado actual en la protoboard:

- La ESP32 está **fuera** de la protoboard y se conecta con cables macho-hembra.
- Los pines largos del amplificador quedaron soldados **del mismo lado que la bornera verde**. Por eso está clavado en la **orilla** de la protoboard, con la bornera colgando por fuera. Funciona; no hay que desoldarlo.
- Cableado del amplificador:

  | Fila | Pin del amplificador | Cable | Pin de la ESP32 |
  |---|---|---|---|
  | 15 | LRC | naranja | 16 |
  | 16 | BCLK | blanco | 15 |
  | 17 | DIN | morado | 7 |
  | 18 | GAIN | sin cable | — |
  | 19 | SD | azul | 17 |
  | 20 | GND | café | GND |
  | 21 | Vin | rojo | 5Vin |

- La bocina está en la bornera.

**Siguiente paso, la fase 4:**

1. Poner el micrófono atravesando el canal central de la protoboard, una tira de 3 pines a cada lado y lejos de las filas 15-21. El agujerito queda hacia arriba y libre.
2. Conectar 6 cables macho-hembra: VDD a **3V3**, GND a GND, L/R a GND, SCK a 4, WS a 5 y SD a 6.
3. Botón provisional: un cable en el GPIO 1 y otro en GND; juntar las puntas es presionar.
4. Pedir foto **antes** de conectar el USB.
5. Probar:
   - Presionar: bip y LED rojo.
   - Hablar unos 3 s y soltar: LED verde y repite la voz.
   - Una presión de menos de 0.3 s no repite nada.
   - Una presión de más de 10 s corta a los 10 s.

Ajustes si falla:

- Si se oye bajito, bajar `MIC_GAIN_SHIFT` a 13 o 12.
- Si se oye saturado, subirlo a 15.
- Si solo hay ruido, revisar que L/R vaya a GND y los cables SCK, WS y SD.

Al pasar cada fase, anota fecha y notas en la tabla de `PRUEBAS.md` y una fila en la bitácora de `recovery.md`.

## 6. Reglas (obligatorias)

- **El repo es público:** nunca subir contraseñas (tampoco la del WiFi), archivos `.env`, tokens ni datos reales de niños. Los datos de demostración son ficticios.
- **Nunca escribas contraseñas ni códigos de verificación**, incluida la del WiFi en el portal "Dino-XXXX": las escribe la persona.
- **Antes de subir:** correr los checks de `CLAUDE.md`:
  - Firmware: `pio test -e native && pio run -e dino-n16r8 && pio run -e dino`.
  - Backend: `pytest` en `backend/`.
  - Frontend, si se tocó: `npm run check:emoji && npm run lint && npm run build`.
  - Actualizar `recovery.md` en el mismo commit.
  - Después de hacer push, revisar que el CI (GitHub Actions) quede en verde.
- **Push:** Yazmin tiene autorizado que los cambios que **ella** pida se suban directo a `main`. Si trabajas para Carlos u otra persona, **pide confirmación antes de hacer commit o push** y haz `git pull` antes para no chocar cambios.
- **Web:** sin emojis; íconos solo de `react-icons` (ver `CLAUDE.md`).
- **Seguridad eléctrica:**
  - Conectar cables solo con el USB desconectado.
  - Revisar 5V y GND antes de conectar.
  - Usar pulsera antiestática; nada de unicel blanco ni la bolsa plateada debajo de la placa encendida.
  - Soldar máximo 3 s por pin.
- **Antes de que un niño lo use:** batería fija y protegida, carga solo por un adulto y cerrar los pendientes de privacidad y legales de `recovery.md`.

## 7. Pendientes fuera del hardware (solo si los piden)

Endpoints de voz del dispositivo, proveedores de voz e IA, backend real, revisión legal y validación con papás. Ver la sección de pendientes de `recovery.md`.
