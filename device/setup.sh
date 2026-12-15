#!/usr/bin/env bash
# Instalación en la Raspberry Pi (Raspberry Pi OS Lite). Ejecutar desde la carpeta device/:
#   bash setup.sh
set -euo pipefail

cd "$(dirname "$0")"
DEVICE_DIR="$(pwd)"

echo "==> Paquetes del sistema"
sudo apt-get update
sudo apt-get install -y python3-venv alsa-utils i2c-tools bluez

echo "==> Entorno de Python"
python3 -m venv .venv
.venv/bin/pip install --upgrade pip
.venv/bin/pip install -r requirements.txt

[ -f .env ] || cp .env.example .env

echo "==> Audio I2S (MAX98357A) e I2C (batería)"
CONFIG=/boot/firmware/config.txt
[ -f "$CONFIG" ] || CONFIG=/boot/config.txt
sudo sed -i 's/^dtparam=audio=on/#dtparam=audio=on/' "$CONFIG"
grep -q '^dtoverlay=max98357a' "$CONFIG" || echo 'dtoverlay=max98357a' | sudo tee -a "$CONFIG" >/dev/null
grep -q '^dtparam=i2c_arm=on' "$CONFIG" || echo 'dtparam=i2c_arm=on' | sudo tee -a "$CONFIG" >/dev/null

echo "==> Servicio systemd"
sed -e "s|/home/pi/dinosaurium-ibm/device|$DEVICE_DIR|g" -e "s|^User=pi|User=$USER|" \
  systemd/dinosaurium-device.service | sudo tee /etc/systemd/system/dinosaurium-device.service >/dev/null
sudo systemctl daemon-reload
sudo systemctl enable dinosaurium-device.service

echo
echo "Listo. Reinicia la Raspberry para activar el audio I2S:  sudo reboot"
echo "Después, revisa el servicio con:  journalctl -u dinosaurium-device -f"
