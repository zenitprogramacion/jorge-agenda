## Why

Hoy Schedder solo ofrece la vista de mes. El usuario no puede acercar o alejar el detalle de su agenda (día o semana) sin salir del calendario. La task 229 pide poder cambiar entre día, semana y mes para organizar y revisar eventos con el nivel de detalle adecuado.

## What Changes

- Añadir **vista de semana** y **vista de día** al calendario, además de la de mes existente.
- Permitir **cambiar de modo** (día / semana / mes) desde la toolbar del calendario.
- Al cambiar de modo, **mantener el día activo** como fecha de referencia.
- En día y semana, **listar o agrupar** los eventos del periodo (sin franjas horarias / timeline).
- Navegación anterior / siguiente / Hoy coherente con el modo activo.
- Crear, ver y editar eventos por modal también desde día y semana.
- El modo de vista es **solo de sesión** (no persistir entre aperturas de la app).
- Fuera de alcance: vista año u otras; CRUD de categorías; cambios al modelo/API de eventos; timeline; persistencia del modo.

## Capabilities

### New Capabilities
- (ninguna)

### Modified Capabilities
- `calendar-view`: Extender de “al menos mes” a tres modos (día, semana, mes) con selector, día activo compartido, listados en día/semana, y navegación de periodo por modo.

## Impact

- Código: `src/controllers/calendar.controller.ts`, `src/views/calendar/` (`month.ejs`, nuevos `week.ejs` / `day.ejs`), partials de toolbar/layout, `src/public/js/calendar.js`, `src/public/css/theme.css`, `src/utils/datetime.ts` (rangos de semana/día).
- Rutas HTML: query o path para `view` + fecha de referencia (`date` / `year`+`month` existentes).
- API: sin cambios de contrato de eventos/categorías (reutilizar listado por rango `from`/`to` si aplica).
- Docs: `docs/design/ui-layout-contract.md`, `docs/frontend-standards.md` (vistas día/semana).
- ZenTao: task-229 (intención de negocio ya enriquecida).
