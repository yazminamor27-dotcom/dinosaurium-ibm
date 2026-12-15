# Dinosaurium IBM: reglas para Claude

El contexto completo, las reglas y los pendientes están en `recovery.md`. Léelo antes de cambiar algo y actualízalo en el mismo commit que el cambio.

## Diseño del frontend

- **Prohibido usar emojis en la página web.** Esto aplica a textos, botones, íconos y datos de ejemplo. El CI falla si encuentra uno (`npm run check:emoji` en `frontend/`).
- **Íconos solo de `react-icons`.**
  - Agrega el ícono al catálogo `frontend/src/icons.ts`.
  - Píntalo con `<Icon name="..." />`, que vive en `frontend/src/components/ui.tsx`.
  - Los datos (`src/data/*`) guardan solo el nombre del ícono (`IconName`), nunca un componente ni un emoji.
  - El set principal es Tabler (`react-icons/tb`). Úsalo para que todo se vea igual.
- **Estados con texto.** Un ícono de estado (verde, amarillo, rojo) siempre lleva su texto al lado; nunca se depende solo del color.
- **Plugin de diseño.** Al crear o rediseñar pantallas, usa el plugin `frontend-design`, que está activado en `.claude/settings.json`.
- **Estilos.** Tailwind 4; la paleta base es slate más indigo.

## Antes de subir

- **Frontend:** `cd frontend && npm run check:emoji && npm run lint && npm run build`.
- **Backend y dispositivo:** `pytest` en `backend/` y en `device/`.
