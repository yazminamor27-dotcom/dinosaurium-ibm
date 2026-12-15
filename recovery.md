# recovery.md — Dinosaurium IBM

> Documento de contexto para retomar el proyecto en cualquier momento (personas o IA).
> **Regla:** se actualiza cada vez que el proyecto avanza. Agrega una entrada en la *Bitácora* y ajusta las secciones afectadas.

Última actualización: 2026-12-15

---

## 1. Qué es el proyecto

Dispositivo basado en **Raspberry Pi**, portátil y alimentado por **batería**, que:

- Se conecta a **internet por WiFi**.
- Tiene **bocina** para reproducir audio.
- Tiene **Bluetooth**.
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
├── device/      programa que corre en la Raspberry Pi (Python, systemd)
├── .github/     CI (pruebas y build) y despliegue a GitHub Pages
└── recovery.md  este documento
```

| Parte | Tecnología | Estado |
|---|---|---|
| Backend | FastAPI, Uvicorn, pydantic-settings | Base lista: `/`, `/status`, `/health`, CORS configurable |
| Frontend | React 19, TypeScript, Tailwind 4, Vite | **Prototipo del panel para papás con datos ficticios** (`src/data/demo.ts`): Hoy, Alertas, Tendencias, Personas, Mensajes, Consejos, Ajustes. Navegación por hash (`#alertas`, `#personas?p=diego`). Solo Ajustes consulta la API real (`/status`). **Ajustes es editable** (perfil, dino, rutinas, tutores) y se guarda en `localStorage` (`src/data/settings.ts`, clave `dinosaurium.settings.v1`); los nombres editados se reflejan en todo el panel. Íconos con `react-icons` (Tabler + Game Icons), catálogo en `src/icons.ts` y componente `<Icon>` en `src/components/ui.tsx`. Diseño responsive (celular con barra inferior y hoja "Más", tablet con riel, escritorio con barra lateral), tokens propios (`brand`/`ink`, Nunito) en `src/index.css`; reglas de diseño en `CLAUDE.md` |
| Dispositivo | Python 3.11+ (solo stdlib + smbus2), systemd, ALSA | Programa listo: consulta `/status`, sonido en cambios, batería por I2C. Hardware por comprar |
| CI/CD | GitHub Actions | Pruebas del backend, revisión de emojis (`npm run check:emoji`) y build del frontend; frontend publicado en GitHub Pages |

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

**Dispositivo (en la Mac, para desarrollo)**
```bash
cd device
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
python -m dinodevice
```
Instalación en la Raspberry: ver `device/README.md` (`bash setup.sh`).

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

### Dispositivo (`device/`)

- Paquete `dinodevice`: `config.py` (variables de entorno / `.env`), `api.py` (cliente HTTP con stdlib), `audio.py` (`aplay`, tonos generados si no hay WAV), `battery.py` (INA219 del UPS HAT (C), I2C 0x43), `main.py` (bucle).
- Comportamiento: consulta `/status` cada `POLL_INTERVAL` (60 s); suena solo en cambios (en línea/sin conexión); con batería ≤ 20 % avisa una vez y consulta cada 300 s.
- Se instala con `device/setup.sh`: activa `dtoverlay=max98357a`, apaga el audio interno, activa I2C y registra el servicio `dinosaurium-device` (systemd).
- Cableado MAX98357A: VIN→pin 2, GND→pin 6, BCLK→pin 12 (GPIO18), LRC→pin 35 (GPIO19), DIN→pin 40 (GPIO21).
- Bluetooth: `AUDIO_DEVICE=bluealsa` tras emparejar con `bluetoothctl` (gasta más batería).
- CI prueba `device/` con Python 3.11 (versión de Raspberry Pi OS Bookworm).

## 5. Hardware elegido

| Componente | Elección | Notas |
|---|---|---|
| Placa | Raspberry Pi Zero 2 WH | WiFi + Bluetooth 4.2, 512 MB RAM, bajo consumo (~0.6 W reposo) |
| Batería | Waveshare UPS HAT (C), 1000 mAh (alternativa: PiSugar 3, 1200 mAh) | Autonomía realista **3–6 h**. La PiSugar 3 **Plus** 5000 mAh NO es compatible con la Zero |
| Audio | Amplificador I2S MAX98357A (MakerHawk) + bocina 3 W / 4 Ω (Gikfun EK1725) | El amplificador requiere soldar pines |
| Almacenamiento | microSD SanDisk Extreme 32 GB | Cuidado con vendedores de memorias falsas |
| Micrófono | INMP441 I2S (AITRIP, paquete de 3 con cables hembra-hembra) | Comparte BCLK (GPIO18) y LRC (GPIO19) con el amplificador; SD→GPIO20 (pin 38), L/R→GND, VDD→3.3 V (pin 1). Para usar micrófono y amplificador a la vez se suele usar `dtoverlay=googlevoicehat-soundcard` (por validar en la Pi real) |
| Botón (pancita) | Módulo de botón 12×12 mm con salida digital | Propuesta: GPIO17 (pin 11). Solo se escucha mientras se presiona |
| Extras | Jumpers hembra-hembra, mini protoboard (para compartir pines BCLK/LRC), cautín, cargador 5 V ≥ 2.5 A | |

Links de compra y análisis: ver la conversación del 2026-12-14 (precios aproximados en MXN, total ~$2,800–3,800).

## 6. Delimitantes (restricciones)

1. **Energía:** el dispositivo debe funcionar con batería, sin estar conectado siempre a la corriente. Priorizar bajo consumo en hardware y software (evitar consultas constantes, usar intervalos razonables, apagar lo que no se use).
2. **Hardware limitado:** la Pi Zero 2 W tiene 512 MB de RAM: nada de procesamiento pesado (IA local, video) en el dispositivo; eso va en el backend.
3. **Sin salida de audio nativa:** la Zero no tiene jack; el audio sale por I2S (MAX98357A) o por Bluetooth.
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

- [ ] Comprar el hardware (sección 5).
- [x] Crear `device/`: programa para la Pi que consulte la API y reproduzca audio (I2S / Bluetooth).
- [ ] Definir qué hará la API para el dispositivo (endpoints de audio, mensajes, configuración).
- [x] Publicar el backend (Vercel) y conectar el frontend publicado.
- [x] Guía de instalación en la Raspberry (`device/README.md` + `setup.sh`).
- [ ] Probar `setup.sh` y el audio en la Raspberry real cuando llegue el hardware.
- [ ] Medir la autonomía real de la batería con la carga de trabajo final.
- [ ] Comprar micrófono I2S (INMP441) y botón (links elegidos el 2026-12-15).
- [ ] Actualizar `device/setup.sh` para micrófono + amplificador (overlay) y agregar el botón al programa.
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
