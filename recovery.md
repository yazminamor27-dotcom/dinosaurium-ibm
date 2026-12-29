# recovery.md — Dinosaurium IBM

> Documento de contexto para retomar el proyecto en cualquier momento (personas o IA).
> **Regla:** se actualiza cada vez que el proyecto avanza. Agrega una entrada en la *Bitácora* y ajusta las secciones afectadas.

Última actualización: 2026-12-29

---

## 1. Qué es el proyecto

Dispositivo basado en **ESP32-S3** (desde 2026-12-28; antes se planeó con Raspberry Pi), dentro de un dinosaurio de juguete reacondicionado, portátil y alimentado por **batería**, que:

- Se conecta a **internet por WiFi**.
- Tiene **bocina** para reproducir audio.
- Tiene **micrófono** y un **botón** en la panza (solo escucha mientras se presiona).
- **Consume la API** de Dinosaurium IBM (este repositorio).

Además incluye un **panel web para los papás**.

**Concepto de producto:** el dinosaurio es el **amigo** del niño (platica, acompaña, cuenta cuentos) y avisa a los papás **solo** cuando nota algo preocupante (acoso, tristeza persistente, problemas sociales/personales, peligro). No es un espía. Detalle completo, principios y decisiones pendientes en **`docs/concepto.md`** (leerlo antes de cambiar el comportamiento del dino o del panel).

## Enlaces

- **Repositorio (público):** https://github.com/yazminamor27-dotcom/dinosaurium-ibm
- **Frontend (Vercel, principal):** https://dinosaurium-ibm.vercel.app
- **API (Vercel):** https://dinosaurium-ibm-api.vercel.app · docs: https://dinosaurium-ibm-api.vercel.app/docs
- **Frontend (GitHub Pages, espejo):** https://yazminamor27-dotcom.github.io/dinosaurium-ibm/
- **Vercel:** cuenta `yazminamor27` (plan Hobby, entra con GitHub). Proyectos: `dinosaurium-ibm-api` (raíz `backend/`) y `dinosaurium-ibm` (raíz `frontend/`). La app de GitHub de Vercel solo tiene acceso a este repo.
- **Colaboradores:** yazminamor27-dotcom (dueña), CarlosIsaelRamirezGonzalez (permiso de escritura; invitación enviada 2026-12-14)

## 2. Arquitectura

```
dinosaurium-ibm/
├── backend/     API FastAPI (Python 3.12)
├── frontend/    React + TypeScript + Tailwind (Vite): panel para papás
├── docs/        concepto del producto
├── firmware/    programa del dino para la ESP32-S3 (PlatformIO + Arduino, C++)
├── .github/     CI (pruebas y build) y despliegue a GitHub Pages
└── recovery.md  este documento
```

| Parte | Tecnología | Estado |
|---|---|---|
| Backend | FastAPI, Uvicorn, pydantic-settings | Base lista: `/`, `/status`, `/health`, CORS configurable |
| Frontend | React 19, TypeScript, Tailwind 4, Vite | **Prototipo del panel para papás con datos ficticios** (`src/data/demo.ts`): Hoy, Alertas, Tendencias, Personas, Mensajes, Consejos, Ajustes. Navegación por hash (`#alertas`, `#personas?p=diego`). Solo Ajustes consulta la API real (`/status`). **Ajustes es editable** (perfil, dino, rutinas, tutores) y se guarda en `localStorage` (`src/data/settings.ts`, clave `dinosaurium.settings.v1`); los nombres editados se reflejan en todo el panel. Íconos con `react-icons` (Tabler + Game Icons), catálogo en `src/icons.ts` y componente `<Icon>` en `src/components/ui.tsx`. Diseño responsive (celular con barra inferior y hoja "Más", tablet con riel, escritorio con barra lateral), tokens propios (`brand`/`ink`, Nunito) en `src/index.css`; reglas de diseño en `CLAUDE.md` |
| Dispositivo | ESP32-S3, PlatformIO, Arduino (core 2.x), WiFiManager, ArduinoJson | Programa listo y compilando: WiFi con portal, consulta `/status` por HTTPS, sonido en cambios, batería por ADC, botón con "modo loro" (prueba de micrófono y bocina). Falta probarlo en la placa real |
| CI/CD | GitHub Actions | Pruebas del backend, pruebas de la lógica del dino y compilación del firmware, revisión de emojis (`npm run check:emoji`) y build del frontend; frontend publicado en GitHub Pages |

## 3. Cómo correrlo localmente

**Backend**
```bash
cd backend
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
uvicorn app.main:app --reload      # http://127.0.0.1:8000/docs
pytest                             # pruebas
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env               # VITE_API_URL -> backend
npm run dev                        # http://localhost:5173
```

**Firmware (ESP32-S3)**
```bash
pip install platformio            # o la extensión PlatformIO de VS Code
cd firmware
pio test -e native                # pruebas de la lógica en la Mac
pio run -t upload                 # compila y sube (entorno por defecto dino-n16r8)
pio device monitor                # mensajes del dino
```
Conexiones y uso: ver `firmware/README.md`.

## 4. Despliegue

Todo se despliega solo al hacer push a `main` (y Vercel crea *previews* para cada PR).

| Qué | Dónde | Cómo |
|---|---|---|
| Backend | Vercel, proyecto `dinosaurium-ibm-api` | Preset FastAPI; entrada `backend/index.py`. Variable `ENVIRONMENT=production` |
| Frontend | Vercel, proyecto `dinosaurium-ibm` | Preset Vite. Variable `VITE_API_URL=https://dinosaurium-ibm-api.vercel.app` |
| Frontend (espejo) | GitHub Pages | `.github/workflows/deploy-pages.yml`; variable de repo `API_URL` |

- **CORS:** los orígenes permitidos están en `backend/app/config.py` (`cors_origins`) y se pueden sobrescribir con la variable `CORS_ORIGINS`. Si se agrega un dominio nuevo, agregarlo ahí.
- **Serverless:** en Vercel la API corre como función; `uptime_seconds` se reinicia en cada arranque en frío. No guardar estado en memoria: lo que deba persistir irá a una base de datos.
- **Plan Hobby:** solo para uso personal / no comercial. Si el proyecto se vuelve comercial, cambiar a Pro.

### Firmware (`firmware/`)

- Se sube a la placa por USB desde la computadora (no se despliega solo). El programa anterior para Raspberry Pi (`device/`) se borró el 2026-12-28; sigue en el historial de git (commits hasta `550e3b4`).
- Archivos: `include/config.h` (pines, tiempos, URL de la API), `include/root_ca.h` (certificados raíz GTS Root R1 e ISRG Root X1 para HTTPS), `src/audio.cpp` (I2S: amplificador en I2S1, micrófono en I2S0, tonos), `src/net.cpp` (WiFiManager + `GET /status`), `src/main.cpp` (bucle, botón, batería, LED), `lib/dino_logic/` (lógica pura con pruebas en `test/`).
- Comportamiento: consulta `/status` cada 60 s; suena solo en cambios; con batería ≤ 20 % avisa una vez y consulta cada 300 s. Botón: escucha mientras se presiona (4 s, 10 s con PSRAM) y repite al soltar; el audio solo vive en RAM y se borra. Botón 5 s al encender = borrar WiFi.
- Pines: micrófono SCK 4, WS 5, SD 6; amplificador BCLK 15, LRC 16, DIN 7, SD 17; botón 1 (a GND); batería 2 (divisor 100k/100k).
- Entornos: `dino-n16r8` (por defecto, la placa del dino: 16 MB flash + 8 MB PSRAM), `dino` (cualquier DevKitC-1 sin PSRAM), `native` (pruebas).
- CI corre `pio test -e native`, `pio run -e dino-n16r8` y `pio run -e dino`.
- **Traspaso para Carlos:** `docs/traspaso-hardware.pdf`.
- **Handoff para otro agente:** `docs/handoff-agente.md`.
- **Plan de pruebas antes de producción:** `firmware/PRUEBAS.md` (protoboard primero, luego batería, luego dentro del dino).

## 5. Hardware elegido

Decisión (2026-12-28, recálculo de Carlos): se programa en **ESP32-S3** en lugar de Raspberry Pi Zero 2 W. Ventajas: mucha más batería, enciende al instante, más pequeña y más barata. Lo pesado (voz, IA) va en el backend.

| Componente | Elección | Estado |
|---|---|---|
| Placa | ESP32-S3 DevKitC-1 (dos USB-C, LED RGB) | Comprada. **N16R8** confirmado (16 MB flash, 8 MB PSRAM octal: GPIO 35–37 no se usan) |
| Batería | LiPo 3.7 V 1200 mAh 4.44 Wh (953043, ~43×30×9.5 mm), 3 cables (amarillo = termistor, no se usa) | Comprada |
| Cargador | TP4056 USB-C (6 contactos, parece con protección) | Comprado |
| Elevador | MT3608 (ajustar a 5.0 V antes de conectar) + interruptor deslizable | Comprado |
| Micrófono | INMP441 I2S | Comprado (hay que soldar pines) |
| Amplificador | MAX98357A I2S (placa morada, terminal verde para la bocina; pines LRC, BCLK, DIN, GAIN, SD, GND, Vin) | Comprado (parece venir más de uno; hay que soldar pines). La ESP32-S3 no tiene salida de audio propia |
| Bocina | Bocina redonda nueva con conector (medir ohms; puede no caber en la cabeza) o la original del dino | Comprada |
| Botón | Botón original de la panza del dino (identificar sus 2 cables con el multímetro) | Reusar |
| Prototipo | Protoboard MB-102, cables Dupont, placa perforada Master Circuit MOD 400 (para la versión soldada, cortarla), cable de silicón rojo/negro/azul, cable USB-A a C | Comprado |
| Extras | 2 resistencias de 100 kΩ (medir batería), cautín, multímetro, adaptador USB-C a USB-A para la Mac | Por confirmar |

**Juguete original (CogniToys Dino, 2015):** tarjeta con TI CC3200 ("Rev 2E"), placa de luces en la cabeza, bocina, micrófono en un poste de la cabeza, placa del botón de la panza (6 cables) y portapilas con un capacitor. Se reusan carcasa, botón y quizá bocina y espacio del portapilas; la tarjeta original se guarda en bolsa antiestática. A revisar: terminales de la bocina original (residuo oscuro), soldaduras de la placa de la cabeza y corrosión en el portapilas.

## 6. Delimitantes (restricciones)

1. **Energía:** el dispositivo debe funcionar con batería, sin estar conectado siempre a la corriente. Priorizar bajo consumo en hardware y software (evitar consultas constantes, usar intervalos razonables, apagar lo que no se use).
2. **Hardware limitado:** la ESP32-S3 tiene ~320 KB de RAM (más 8 MB de PSRAM, la placa es N16R8): nada de procesamiento pesado (reconocimiento de voz, IA) en el dispositivo; eso va en el backend. El dino solo graba, envía y reproduce.
3. **Sin salida de audio nativa:** la ESP32-S3 no tiene DAC; el audio sale por I2S al amplificador MAX98357A.
4. **Python 3.12** para el backend (Python 3.15 aún tiene problemas con algunas librerías).
5. **GitHub Pages solo hospeda el frontend**, no la API.
6. **Vercel serverless:** sin procesos en segundo plano ni estado en memoria; límites de tiempo por petición del plan Hobby.

## 7. Reglas del proyecto

**Reglas de producto (no negociables, ver `docs/concepto.md`):**
- Los papás nunca ven conversaciones textuales: solo resúmenes, ánimo y alertas.
- El dino es transparente con el niño sobre cuándo avisa a los papás.
- No se guarda audio. El dino solo escucha al presionar el botón.
- No se diagnostica; se describe y se sugiere ayuda profesional.
- Personas mencionadas: solo nombre, quién es, cómo/dónde se conocieron y cómo se siente el niño con ella. Sin apellidos, direcciones ni datos de terceros; no sale de la familia; se puede borrar.
- Los datos del prototipo son ficticios; nunca usar datos de niños reales sin consentimiento y aviso de privacidad.

**Reglas técnicas:**

- **Secretos:** nunca subir archivos `.env`; solo `.env.example` con valores de ejemplo.
- **Estructura del backend:** cada grupo de endpoints va en `backend/app/routers/` y se registra en `app/main.py`. Toda configuración se lee de `app/config.py` (variables de entorno).
- **Pruebas:** cada endpoint nuevo lleva su prueba en `backend/tests/`. No se hace merge si el CI falla.
- **Frontend:** las llamadas a la API van en `frontend/src/api/`; la URL de la API sale de `VITE_API_URL`, nunca escrita a mano.
- **Sin emojis en la web (pedido por Carlos, 2026-12-15):** prohibido usar emojis en el frontend (textos, íconos, datos de ejemplo). Todo ícono es de `react-icons`: se agrega al catálogo `frontend/src/icons.ts` y se pinta con `<Icon name="...">`. Los datos guardan solo el nombre del ícono. El CI falla si encuentra un emoji (`frontend/scripts/no-emoji.mjs`). Los íconos de estado siempre van con texto, nunca solos.
- **Diseño:** el repo trae activado el plugin oficial `frontend-design` de Anthropic (`.claude/settings.json`); usarlo al crear o rediseñar pantallas. Las reglas para Claude están en `CLAUDE.md`.
- **Repositorio público:** nunca subir datos personales, credenciales ni información de clientes.
- **Ramas:** `main` es estable y se publica sola en Vercel y Pages. Los cambios pedidos a Claude se suben directo a `main` (acordado 2026-12-14), siempre con pruebas y build pasando antes del push. Colaboradores: preferir ramas `feature/...` + pull request (Vercel genera preview).
- **Commits:** mensajes en español, claros, en imperativo ("Agregar endpoint de audio").
- **Idioma:** código e identificadores en inglés; textos para el usuario, documentación y commits en español.
- **Este documento:** se actualiza en el mismo commit/PR que introduce el cambio.

## 8. Pendientes / siguientes pasos

- [x] Comprar el hardware base (sección 5).
- [x] Comprar el amplificador MAX98357A.
- [ ] Conseguir 2 resistencias de 100 kΩ (medir batería) y un conector que coincida con el de la batería (3 pines, para no cortar sus cables).
- [x] Programa del dispositivo (primero para Raspberry Pi, reescrito para ESP32-S3 en `firmware/`).
- [ ] Definir qué hará la API para el dispositivo (endpoints de audio, mensajes, configuración).
- [x] Publicar el backend (Vercel) y conectar el frontend publicado.
- [ ] Seguir `firmware/PRUEBAS.md` (fases 1–3 listas; faltan 4–10): protoboard, batería, autonomía, botón original, acomodo y versión soldada.
- [ ] Medir dónde cabe todo dentro del dino y pasar el circuito a la placa perforada.
- [ ] Medir la autonomía real de la batería con la carga de trabajo final.
- [ ] Decidir edad objetivo, nombre/personalidad del dino y proveedores de voz e IA.
- [ ] Validar el prototipo del panel con papás reales.
- [ ] Backend real del panel: base de datos, inicio de sesión de papás, endpoints de resúmenes/alertas/mensajes/personas/ajustes (reemplazar `localStorage`).
- [ ] Revisión legal (datos de menores, consentimiento, aviso de privacidad).

## 9. Bitácora

| Fecha | Cambio |
|---|---|
| 2026-12-13 | Proyecto creado: API FastAPI con `/status` y `/health`. |
| 2026-12-13 | Reorganización en `backend/` y `frontend/` (React + TS + Tailwind). CORS en el backend. |
| 2026-12-14 | Hardware investigado y elegido (sección 5). Corrección: PiSugar 3 Plus no es compatible con la Zero. |
| 2026-12-14 | Se crea `recovery.md`, CI en GitHub Actions y despliegue del frontend a GitHub Pages. |
| 2026-12-14 | Repo público creado en GitHub, Pages activado y funcionando, invitación a CarlosIsaelRamirezGonzalez. |
| 2026-12-14 | Cuenta Vercel (Hobby) creada con GitHub. Backend y frontend desplegados en Vercel; CORS para Vercel y Pages. |
| 2026-12-14 | Regla: todo cambio pedido se sube a GitHub (`main`) y se despliega automáticamente. |
| 2026-12-14 | Carpeta `device/`: programa de la Raspberry (API, audio I2S/Bluetooth, batería), `setup.sh`, servicio systemd, pruebas y job de CI. |
| 2026-12-15 | Concepto de producto definido (`docs/concepto.md`). Prototipo del panel para papás con 6 pestañas y datos ficticios. |
| 2026-12-15 | Nueva pestaña **Personas**: fichas de amigos, maestros, familia, etc. (quién es, cómo y dónde se conocieron, cómo se siente el niño), ligadas desde las alertas. |
| 2026-12-15 | Ajustes editables: perfil del niño, nombre y modo dormir del dino, rutinas y tutores (guardado en el navegador, botón para restablecer). |
| 2026-12-15 | Sin emojis en la web: se reemplazan por `react-icons` (menú, estados, ánimo, personas, mensajes, rutinas con selector de ícono). Revisión automática en CI. Plugin de diseño `frontend-design` instalado a nivel proyecto y `CLAUDE.md` con las reglas. |
| 2026-12-15 | Rediseño responsive y de UX/UI (pedido por Carlos): navegación por tamaño de pantalla, paleta y tipografía propias, titular del día y tira de la semana en Hoy, gráficas al ancho real, áreas táctiles de 44 px, avisos con Deshacer, validación en Ajustes, accesibilidad (foco, saltar al contenido, movimiento reducido). |
| 2026-12-28 | Revisión del juguete original (CogniToys Dino con TI CC3200) y del hardware comprado. Recálculo de Carlos: el dino se programa en **ESP32-S3**. Nueva carpeta `firmware/` (PlatformIO): WiFi con portal, `/status` por HTTPS, sonidos en cambios, batería, botón con modo loro; pruebas nativas y compilación en CI. Se borra `device/` (Raspberry Pi). |
| 2026-12-28 | Confirmado: el amplificador MAX98357A sí se compró (venía en otra bolsa). |
| 2026-12-28 | ESP32-S3 confirmada como **N16R8**: entorno por defecto `dino-n16r8` (CI compila ambos). Plan de pruebas antes de producción en `firmware/PRUEBAS.md` (protoboard primero). |
| 2026-12-28 | Pruebas: fases 1, 2 y 3 de `firmware/PRUEBAS.md` pasadas (WiFi, soldadura de pines del amplificador y micrófono, bocina suena). Sigue la fase 4 (micrófono y modo loro). |
| 2026-12-28 | Documento de traspaso para Carlos (hardware, armado actual, qué está programado y cómo seguir): `docs/traspaso-hardware.pdf` (fuente `docs/traspaso-hardware.html`, se genera con Chrome en modo headless). |
| 2026-12-29 | `docs/handoff-agente.md`: contexto para que otro agente continúe (hardware, firmware, estado de pruebas, reglas). |
