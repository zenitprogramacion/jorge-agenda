## Why

En el modal de crear/editar evento la categoría se elige con un desplegable que no muestra el color de cada opción. La task 228 pide reemplazarlo por chips horizontales con color + nombre para que la elección sea más clara y coherente con el resto de la agenda.

## What Changes

- Sustituir el `<select>` de categoría del modal de evento por **chips/píldoras horizontales** (selección única).
- Cada chip muestra el **color** y el **nombre** de la categoría.
- Conservar la opción **“Sin categoría”** (categoría sigue siendo opcional).
- Al editar, preseleccionar el chip de la categoría actual (o “Sin categoría”).
- Sin cambios de API ni de modelo de datos.
- Fuera de alcance: sección CRUD de categorías, chips del calendario, leyenda.

## Capabilities

### New Capabilities
- (ninguna)

### Modified Capabilities
- `calendar-view`: El modal de evento elige categoría con chips horizontales con color, no con select; mantiene “Sin categoría” y preselección al editar.

## Impact

- Código: `src/views/partials/event-modal.ejs`, `src/public/js/calendar.js`, `src/public/css/theme.css`.
- Docs: `docs/design/ui-layout-contract.md` (patrón del modal de evento).
- ZenTao: task-228.
