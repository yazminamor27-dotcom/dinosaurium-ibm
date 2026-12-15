# device/ — programa de la Raspberry Pi

Programa que corre en la **Raspberry Pi Zero 2 W** con batería. Consulta la API de Dinosaurium IBM y avisa con sonido por la bocina.

## Qué hace

- Consulta `GET /status` de la API cada `POLL_INTERVAL` segundos (60 por defecto).
- Suena **solo cuando algo cambia** (la API se cae o regresa), no en cada consulta, para ahorrar batería.
- Lee la batería del **Waveshare UPS HAT (C)** por I2C. Con batería baja (≤ 20 %) avisa con un sonido **una vez** y consulta con menos frecuencia (cada 5 min).
- Reproduce audio con `aplay`: por el amplificador **I2S MAX98357A** o por una **bocina Bluetooth** (`AUDIO_DEVICE=bluealsa`).
- Usa solo la librería estándar de Python (más `smbus2` para la batería): poco consumo de RAM.

## Conexiones (MAX98357A → Raspberry Pi)

| MAX98357A | Pin físico de la Pi | Función |
|---|---|---|
| VIN | 2 (5 V) | Alimentación |
| GND | 6 (GND) | Tierra |
| BCLK | 12 (GPIO 18) | Reloj de bits I2S |
| LRC | 35 (GPIO 19) | Reloj de canal I2S |
| DIN | 40 (GPIO 21) | Datos de audio I2S |

La bocina (3 W, 4 Ω) se conecta a los bornes `+` y `−` del amplificador. El UPS HAT (C) va debajo de la Pi con pines pogo y no ocupa estos pines (usa I2C: GPIO 2 y 3).

## Instalación en la Raspberry

1. Con **Raspberry Pi Imager**, graba **Raspberry Pi OS Lite (64-bit)** en la microSD. En la configuración avanzada pon: nombre de usuario, red WiFi y activa **SSH**.
2. Enciende la Pi y entra por SSH desde tu Mac: `ssh <usuario>@<nombre>.local`
3. Descarga el proyecto e instala:
   ```bash
   sudo apt-get install -y git
   git clone https://github.com/yazminamor27-dotcom/dinosaurium-ibm.git
   cd dinosaurium-ibm/device
   bash setup.sh
   sudo reboot
   ```
4. Revisa que funcione:
   ```bash
   speaker-test -t sine -f 440 -l 1        # prueba de bocina
   i2cdetect -y 1                          # debe aparecer 43 (batería)
   journalctl -u dinosaurium-device -f     # registros del programa
   ```

Para actualizar después: `cd ~/dinosaurium-ibm && git pull && sudo systemctl restart dinosaurium-device`

## Configuración (`device/.env`)

Ver `.env.example`. Las más importantes:

| Variable | Por defecto | Para qué |
|---|---|---|
| `API_URL` | `https://dinosaurium-ibm-api.vercel.app` | Dirección de la API |
| `POLL_INTERVAL` | `60` | Segundos entre consultas (más alto = más batería) |
| `AUDIO_DEVICE` | `default` | `default` (I2S) o `bluealsa` (Bluetooth) |
| `BATTERY_I2C_ADDRESS` | `0x43` | Sensor de batería; `0` si no hay |

## Bocina Bluetooth (opcional)

```bash
sudo apt-get install -y bluez-alsa-utils
bluetoothctl
  power on
  scan on            # espera a que aparezca la bocina y copia su dirección
  pair XX:XX:XX:XX:XX:XX
  trust XX:XX:XX:XX:XX:XX
  connect XX:XX:XX:XX:XX:XX
  exit
```
Luego en `.env`: `AUDIO_DEVICE=bluealsa`. El Bluetooth gasta más batería que el amplificador I2S.

## Sonidos

Pon archivos WAV en `sounds/` (`startup.wav`, `online.wav`, `offline.wav`, `low_battery.wav`). Si no existen, el programa genera tonos.

## Desarrollo en la Mac

```bash
cd device
python3.12 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
pytest
python -m dinodevice   # corre el programa (sin aplay/batería solo muestra registros)
```
