from fastapi import FastAPI

from app.config import settings
from app.routers import status

app = FastAPI(title=settings.app_name, version=settings.app_version)

app.include_router(status.router)


@app.get("/")
def root():
    return {"message": f"Bienvenido a {settings.app_name}", "docs": "/docs"}
