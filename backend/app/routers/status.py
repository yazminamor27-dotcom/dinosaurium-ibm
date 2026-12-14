from datetime import datetime, timezone

from fastapi import APIRouter

from app.config import settings

router = APIRouter(tags=["status"])

_started_at = datetime.now(timezone.utc)


@router.get("/status")
def status():
    """Estado del servicio: nombre, versión, entorno y tiempo activo."""
    now = datetime.now(timezone.utc)
    return {
        "status": "ok",
        "app": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "started_at": _started_at.isoformat(),
        "uptime_seconds": int((now - _started_at).total_seconds()),
    }


@router.get("/health")
def health():
    """Chequeo simple para balanceadores / monitoreo."""
    return {"status": "ok"}
