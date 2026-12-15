"""Bucle principal: consulta la API, avisa con sonido los cambios y ahorra batería."""

from __future__ import annotations

import logging
import signal
import threading

from .api import ApiClient
from .audio import Player
from .battery import Battery
from .config import Settings, load_settings

log = logging.getLogger("dinodevice")


class Device:
    def __init__(self, settings: Settings, api: ApiClient, player: Player, battery: Battery) -> None:
        self.settings = settings
        self.api = api
        self.player = player
        self.battery = battery
        self.online: bool | None = None
        self.low_battery_warned = False
        self._stop = threading.Event()

    def stop(self, *_: object) -> None:
        log.info("Deteniendo…")
        self._stop.set()

    def next_interval(self, battery_pct: int | None) -> int:
        if battery_pct is not None and battery_pct <= self.settings.low_battery_percent:
            return self.settings.low_battery_interval
        return self.settings.poll_interval

    def tick(self) -> int:
        """Una iteración. Devuelve cuántos segundos esperar antes de la siguiente."""
        online = self.api.is_online()
        if online != self.online:
            log.info("API %s", "en línea" if online else "sin conexión")
            # Solo suena en cambios (no en cada consulta) para ahorrar batería
            if self.online is not None or not online:
                self.player.play("online" if online else "offline")
            self.online = online

        pct = self.battery.percent()
        if pct is not None:
            log.debug("Batería: %s%%", pct)
            low = pct <= self.settings.low_battery_percent
            if low and not self.low_battery_warned:
                log.warning("Batería baja (%s%%)", pct)
                self.player.play("low_battery")
            self.low_battery_warned = low
        return self.next_interval(pct)

    def run(self) -> None:
        log.info("Dinosaurium device iniciado. API: %s", self.settings.api_url)
        self.player.play("startup")
        while not self._stop.is_set():
            wait = self.tick()
            self._stop.wait(wait)


def main() -> None:
    settings = load_settings()
    logging.basicConfig(level=settings.log_level, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    device = Device(
        settings,
        ApiClient(settings.api_url, settings.request_timeout),
        Player(settings.sounds_dir, settings.audio_device),
        Battery(settings.battery_i2c_address),
    )
    signal.signal(signal.SIGTERM, device.stop)
    signal.signal(signal.SIGINT, device.stop)
    device.run()


if __name__ == "__main__":
    main()
