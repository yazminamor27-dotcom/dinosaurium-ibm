"""Configuración del dispositivo, leída de variables de entorno (o de un archivo .env)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path


def _load_env_file(path: Path) -> None:
    """Carga KEY=VALUE de un .env sin sobrescribir variables ya definidas."""
    if not path.is_file():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


@dataclass(frozen=True)
class Settings:
    api_url: str
    poll_interval: int          # segundos entre consultas con batería normal
    low_battery_interval: int   # segundos entre consultas con batería baja
    low_battery_percent: int    # debajo de este % se considera batería baja
    request_timeout: float
    audio_device: str           # dispositivo ALSA para aplay ("default", "bluealsa", ...)
    sounds_dir: Path
    battery_i2c_address: int    # INA219 del Waveshare UPS HAT (C) = 0x43; 0 = sin batería
    log_level: str


def load_settings(env_file: Path | None = None) -> Settings:
    base = Path(__file__).resolve().parent.parent
    _load_env_file(env_file or base / ".env")
    env = os.environ
    return Settings(
        api_url=env.get("API_URL", "https://dinosaurium-ibm-api.vercel.app").rstrip("/"),
        poll_interval=int(env.get("POLL_INTERVAL", "60")),
        low_battery_interval=int(env.get("LOW_BATTERY_INTERVAL", "300")),
        low_battery_percent=int(env.get("LOW_BATTERY_PERCENT", "20")),
        request_timeout=float(env.get("REQUEST_TIMEOUT", "10")),
        audio_device=env.get("AUDIO_DEVICE", "default"),
        sounds_dir=Path(env.get("SOUNDS_DIR", str(base / "sounds"))),
        battery_i2c_address=int(env.get("BATTERY_I2C_ADDRESS", "0x43"), 0),
        log_level=env.get("LOG_LEVEL", "INFO"),
    )
