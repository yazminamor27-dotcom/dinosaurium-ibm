# Dinosaurium IBM

Monorepo con:

- **backend/**: API en FastAPI (Python 3.12)
- **frontend/**: app web en React + TypeScript + Tailwind (Vite)

## Backend

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # si aún no existe
uvicorn app.main:app --reload
```

- API: http://127.0.0.1:8000 · Docs: http://127.0.0.1:8000/docs
- `/status` y `/health`
- Pruebas: `pytest`

Para agregar endpoints: crea un archivo en `app/routers/` y regístralo en `app/main.py`.

## Frontend

```bash
cd frontend
npm install
cp .env.example .env   # VITE_API_URL apunta al backend
npm run dev
```

Abre http://localhost:5173. La página muestra el estado de la API en tiempo real.

Si el frontend corre en otra dirección (p. ej. otra computadora de la red), agrégala a `CORS_ORIGINS` en `backend/.env`.
