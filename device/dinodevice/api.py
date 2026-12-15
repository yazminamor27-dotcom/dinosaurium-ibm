"""Cliente mínimo de la API (solo librería estándar, para no cargar la Pi)."""

from __future__ import annotations

import json
import urllib.error
import urllib.request
from typing import Any

USER_AGENT = "dinosaurium-device/0.1"


class ApiError(Exception):
    pass


class ApiClient:
    def __init__(self, base_url: str, timeout: float = 10) -> None:
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout

    def _get(self, path: str) -> Any:
        req = urllib.request.Request(
            f"{self.base_url}{path}", headers={"User-Agent": USER_AGENT, "Accept": "application/json"}
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as exc:
            raise ApiError(str(exc)) from exc

    def status(self) -> dict[str, Any]:
        return self._get("/status")

    def is_online(self) -> bool:
        try:
            return self.status().get("status") == "ok"
        except ApiError:
            return False
