## Why

Hoy el usuario solo encuentra eventos navegando el calendario por periodo. La task 230 pide un buscador por título sobre toda la agenda para abrir el detalle sin recorrer mes/semana/día a mano.

## What Changes

- Añadir **búsqueda de eventos por título** (único campo; no descripción ni lugar).
- La búsqueda abarca **todos los eventos** de la agenda (no se limita a la vista temporal actual).
- Se dispara **desde el primer carácter** (sin mínimo).
- Exponer un contrato HTTP de búsqueda (query por título) compatible con el listado existente de eventos.
- Mostrar en la UI del calendario un **campo de búsqueda** con lista de resultados (título + fecha/hora; categoría si aporta claridad).
- Al seleccionar un resultado, **abrir el detalle** del evento (modal existente).
- Estado vacío claro sin coincidencias; al limpiar el texto, desaparecen resultados y se vuelve al uso normal del calendario.
- Actualizar `docs/api-spec.yml` (y docs relacionados si aplica) con el parámetro/comportamiento de búsqueda.
- Fuera de alcance: búsqueda avanzada, historial, filtros de categoría del lateral, auth, recurrentes.

## Capabilities

### New Capabilities
- (ninguna)

### Modified Capabilities
- `event-management`: permitir buscar eventos por coincidencia en el título, sin exigir rango de fechas para ese flujo, sobre todos los eventos persistidos.
- `calendar-view`: exponer buscador en la agenda, listar resultados y abrir el detalle del evento al seleccionar uno.

## Impact

- Código: model/controller/validators de eventos; JS/CSS/vistas del calendario (toolbar/header); posible índice o consulta `LIKE` sobre `events.title`.
- API: extensión de `GET /api/events` (p. ej. query `q` / `title`) o endpoint dedicado de búsqueda — decisión en `design.md`.
- Docs: `docs/api-spec.yml`; posiblemente `docs/data-model.md` si se documenta índice de título.
- Specs: deltas en `event-management` y `calendar-view`.
- ZenTao: task-230 (intención de negocio ya enriquecida y cerrada).
