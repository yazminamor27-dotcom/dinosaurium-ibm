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
- **Estilos y tokens.** Tailwind 4 con tokens en `frontend/src/index.css` (`@theme`):
  - `brand` (azul laguna) es el color de acción y del dino; `ink` son los neutros. No uses `slate` ni `indigo`.
  - `emerald`, `amber` y `red` quedan reservados para estados de alerta.
  - Tipografía: Nunito Variable, incluida en el proyecto (`@fontsource-variable`), sin pedir nada a Google.
- **Componentes base** (`components/ui.tsx`): `PageHeader`, `Card`, `Button`, `Segmented`, `LevelBadge`, `Pill`, `Toaster`. Úsalos en lugar de repetir clases; para confirmar una acción usa `toast()` de `data/toast.ts`.

## Responsive y UX

- **Tres diseños:**
  - Celular (`< md`): barra superior fija, barra inferior con Hoy, Alertas, Personas, Mensajes y Más. "Más" abre una hoja con Tendencias, Consejos y Ajustes.
  - Tablet (`md`): riel lateral de íconos con etiqueta.
  - Escritorio (`lg+`): barra lateral completa con el estado del dino.
- **Áreas táctiles** de al menos 44 px en celular (`Button` ya lo hace). Los campos de texto usan `text-base` en celular para que iOS no haga zoom.
- **Listas que no caben** (filtros, la semana) se deslizan en una fila en celular (`overflow-x-auto snap-x scroll-px-4`) y se acomodan en varias filas desde `sm`.
- **Gráficas:** se dibujan al ancho real (ResizeObserver). En celular el detalle va debajo de la gráfica, no en un tooltip.
- **Accesibilidad:** foco visible, enlace "Saltar al contenido", `aria-current` en la navegación, `prefers-reduced-motion` respetado y etiqueta en cada campo.
- **Errores y vacíos:** dicen qué pasó y qué hacer, con un botón para resolverlo. Las acciones importantes muestran un aviso y, si se puede, "Deshacer".
- **Revisión:** antes de subir, revisa la pantalla a 390 px, 820 px y escritorio.

## Antes de subir

- **Frontend:** `cd frontend && npm run check:emoji && npm run lint && npm run build`.
- **Backend:** `pytest` en `backend/`.
- **Firmware (ESP32-S3):** `cd firmware && pio test -e native && pio run -e dino-n16r8 && pio run -e dino`.
