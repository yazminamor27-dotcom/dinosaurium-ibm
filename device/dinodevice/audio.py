"""Reproducción de audio con `aplay` (ALSA).

Funciona igual con el amplificador I2S MAX98357A o con una bocina Bluetooth
(vía BlueALSA, AUDIO_DEVICE=bluealsa). Si no hay archivo de sonido, genera un tono.
"""

from __future__ import annotations

import logging
import math
import shutil
import struct
import subprocess
import tempfile
import wave
from pathlib import Path

log = logging.getLogger(__name__)

SAMPLE_RATE = 22050


def make_tone(path: Path, frequency: float = 880.0, duration: float = 0.25, volume: float = 0.4) -> Path:
    """Escribe un WAV mono de 16 bits con un tono senoidal (con fade para evitar clics)."""
    n = int(SAMPLE_RATE * duration)
    fade = max(1, int(SAMPLE_RATE * 0.01))
    frames = bytearray()
    for i in range(n):
        env = min(1.0, i / fade, (n - i) / fade)
        sample = volume * env * math.sin(2 * math.pi * frequency * i / SAMPLE_RATE)
        frames += struct.pack("<h", int(sample * 32767))
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(bytes(frames))
    return path


class Player:
    # Tonos por defecto si no existe sounds/<nombre>.wav
    TONES = {
        "online": (880.0, 0.2),
        "offline": (330.0, 0.5),
        "startup": (660.0, 0.15),
        "low_battery": (220.0, 0.6),
    }

    def __init__(self, sounds_dir: Path, device: str = "default") -> None:
        self.sounds_dir = sounds_dir
        self.device = device
        self._tmp = Path(tempfile.mkdtemp(prefix="dino-audio-"))
        self.available = shutil.which("aplay") is not None
        if not self.available:
            log.warning("aplay no está instalado: el audio está desactivado")

    def resolve(self, name: str) -> Path:
        custom = self.sounds_dir / f"{name}.wav"
        if custom.is_file():
            return custom
        freq, dur = self.TONES.get(name, (440.0, 0.2))
        generated = self._tmp / f"{name}.wav"
        if not generated.exists():
            make_tone(generated, freq, dur)
        return generated

    def play(self, name: str) -> bool:
        if not self.available:
            return False
        path = self.resolve(name)
        try:
            subprocess.run(["aplay", "-q", "-D", self.device, str(path)], check=True, timeout=30)
            return True
        except (subprocess.SubprocessError, OSError) as exc:
            log.error("No se pudo reproducir %s: %s", name, exc)
            return False
