# Dinosaurium IBM

API base en FastAPI (Python).

## Arranque rápido

```bash
cd ~/dinosaurium-ibm
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # si aún no existe
uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000
- Documentación interactiva: http://127.0.0.1:8000/docs
- Estado: http://127.0.0.1:8000/status
- Salud: http://127.0.0.1:8000/health

## Pruebas

```bash
pytest
```

## Estructura

```
app/
  main.py          # crea la app y registra routers
  config.py        # configuración desde .env
  routers/
    status.py      # /status y /health
tests/
  test_status.py
```

Para agregar endpoints nuevos: crea un archivo en `app/routers/` y regístralo en `app/main.py` con `app.include_router(...)`.
