"""Lectura de batería del Waveshare UPS HAT (C) (sensor INA219 por I2C, dirección 0x43).

Si no hay batería, I2C está apagado o falta smbus2, devuelve None y el programa sigue.
"""

from __future__ import annotations

import logging

log = logging.getLogger(__name__)

# Rango aproximado de una celda Li-Po de 1 celda
VOLTAGE_EMPTY = 3.0
VOLTAGE_FULL = 4.2
_REG_BUS_VOLTAGE = 0x02


def voltage_to_percent(voltage: float) -> int:
    pct = (voltage - VOLTAGE_EMPTY) / (VOLTAGE_FULL - VOLTAGE_EMPTY) * 100
    return int(max(0, min(100, round(pct))))


class Battery:
    def __init__(self, address: int = 0x43, bus: int = 1) -> None:
        self.address = address
        self._bus = None
        if not address:
            return
        try:
            from smbus2 import SMBus  # type: ignore

            self._bus = SMBus(bus)
        except Exception as exc:  # sin I2C o sin smbus2 (p. ej. en la Mac)
            log.info("Batería no disponible: %s", exc)

    def voltage(self) -> float | None:
        if self._bus is None:
            return None
        try:
            raw = self._bus.read_word_data(self.address, _REG_BUS_VOLTAGE)
            raw = ((raw & 0xFF) << 8) | (raw >> 8)  # INA219 es big-endian
            return (raw >> 3) * 0.004
        except OSError as exc:
            log.warning("No se pudo leer la batería: %s", exc)
            return None

    def percent(self) -> int | None:
        v = self.voltage()
        return None if v is None else voltage_to_percent(v)
