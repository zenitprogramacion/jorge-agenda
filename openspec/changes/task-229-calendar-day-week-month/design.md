## Context

Schedder ya tiene calendario SSR (EJS) con **vista de mes**, navegación `?year=&month=`, leyenda, modal CRUD vía API y chips de categoría. Solo existe `src/views/calendar/month.ejs` y `showCalendar` en `calendar.controller.ts`. La task 229 (ZenTao, enrich-us cerrado) exige modos **día**, **semana** y **mes**, con día activo compartido, listados (sin timeline) y modo solo de sesión.

## Goals / Non-Goals

**Goals:**
- Tres modos de visualización con selector en la toolbar.
- Mantener el **día activo** (`date` YYYY-MM-DD) al cambiar de modo.
- Día y semana: listar/agrupar eventos del periodo (sin franjas horarias).
- Anterior / siguiente / Hoy coherentes con el modo.
- Modal create/edit/delete usable desde las tres vistas.
- Actualizar contrato UI (`ui-layout-contract.md`) y estructura de vistas en `frontend-standards.md`.

**Non-Goals:**
- Persistencia del modo (localStorage / cookie / preferencias).
- Timeline / franjas horarias.
- Vista año u agenda lista aparte.
- Cambios a API de eventos/categorías o al modelo de datos.
- FullCalendar u otra librería de calendario pesada.

## Decisions

### 1. Estado de sesión vía query string (sin persistencia)
- **Elección:** `GET /?view=month|week|day&date=YYYY-MM-DD` (default: `view=month`, `date=hoy`).
- Al cambiar de modo, solo cambia `view`; `date` se conserva.
- **Por qué:** Cumple “solo sesión” (URL = estado de la pestaña) sin storage; compartible y testeable.
- **Alternativa descartada:** `localStorage` del último modo — el PO pidió no recordar al reabrir.

### 2. Compatibilidad con `year` / `month` actuales
- Si llegan `year`+`month` sin `date`, derivar `date` al primer día del mes (o hoy si es el mes actual).
- Preferir `date` cuando esté presente; links nuevos usan `view`+`date`.
- **Por qué:** No romper bookmarks/tests del mes.

### 3. Semana: lunes → domingo (alineado al grid mes)
- **Elección:** Semana que contiene el día activo, lunes primero (`weekdayMondayFirst` ya existente).
- UI: siete columnas o secciones por día con eventos listados debajo de cada encabezado de día.
- **Alternativa:** semana domingo→sábado — inconsistente con el mes actual.

### 4. Día / semana = listado agrupado, no timeline
- **Día:** lista ordenada por `startAt` (día completo primero o agrupados; criterio estable documentado en implementación).
- **Semana:** eventos agrupados por día YMD del periodo.
- Reutilizar chips / hover / clic → modal como en mes.
- **Por qué:** Decisión PO; evita CSS/JS de timeline.

### 5. Un controller, tres plantillas
- Extender `showCalendar`: resolver `view` + `date` → rango `from`/`to` → `findEventsInRange` → `res.render('calendar/' + view, …)`.
- Extraer helpers de periodo en `datetime.ts` (`startOfWeek`, `addDays`, `shiftPeriod`, label de periodo).
- Partial compartido de toolbar (selector Día | Semana | Mes + nav + Hoy + Evento).
- **Alternativa:** rutas `/day`, `/week` — más superficie; query unificada es suficiente.

### 6. Navegación por modo
| Modo | Anterior / Siguiente | Hoy |
|------|----------------------|-----|
| day | `date ± 1 día` | `date = hoy` |
| week | `date ± 7 días` | `date = hoy` |
| month | `date ± 1 mes` (clamp al último día del mes destino si hace falta) | `date = hoy` |

### 7. Testing
- Unit: helpers de periodo y resolución de query.
- Integración: `GET /?view=…&date=…` renderiza HTML esperado.
- E2E/smoke: cambio de modo conserva `date`; listados muestran eventos; modal sigue funcionando.
- Reportes según `docs/openspec-tasks-mandatory-steps.md`.

## Risks / Trade-offs

- [Eventos multi-día solo aparecen por `startAt` slice] → Mitigación: mismo criterio que el mes actual; no cambiar semántica en este change.
- [Mes con `date` mid-month vs links viejos `year`/`month`] → Mitigación: reglas de compatibilidad §2 + tests.
- [Tres plantillas duplican toolbar] → Mitigación: partial EJS compartido.
- [Sin persistencia, F5 en otra pestaña “pierde” el modo si el usuario no mira la URL] → Aceptado por PO (sesión = URL).

## Migration Plan

1. Branch `feature/task-229-calendar-day-week-month`.
2. Helpers + controller + vistas week/day + toolbar.
3. Actualizar docs de layout.
4. Rollback: revertir branch; no hay migración de BD.

## Open Questions

- Ninguna bloqueante (PO cerró: día activo, sesión, listado sin franjas).

### Corrección de Ruta (Fix)

**Motivo:** El selector Día | Semana | Mes quedó en la toolbar principal (junto a navegación y “+ Evento”). El PO pide reubicarlo: **justo arriba del calendario, a la derecha, a la altura de la descripción/etiqueta “Categorías”** de la leyenda.

**Estrategia nueva:**
1. La toolbar superior conserva solo: título de periodo (`periodLabel`), anterior / Hoy / siguiente, y “+ Evento”.
2. El `calendar-view-switcher` (Día | Semana | Mes) sale de `calendar-toolbar.ejs` (o deja de renderizarse ahí).
3. En la barra de leyenda (`category-legend-bar`), misma fila visual: izquierda = etiqueta “Categorías” + chips de leyenda; derecha = selector de modo, alineado con la altura del label “Categorías”, inmediatamente encima del grid/listado del calendario.
4. Aplicar el mismo layout en `month.ejs`, `week.ejs` y `day.ejs` (partial compartido si reduce duplicación).
5. Actualizar `docs/design/ui-layout-contract.md` (y CSS mínimo si hace falta) para reflejar la nueva colocación.
6. No cambia la lógica de query `view`+`date`, ni las vistas día/semana/mes en sí.

**Qué queda inválido del diseño previo:** la decisión §5 / Goals de “selector en la toolbar” junto a nav; el selector vive en la fila de leyenda, no en la toolbar de periodo.

### Corrección de Ruta (Fix) — default semana

**Motivo:** El PO pide que la pestaña/modo por defecto del calendario sea **semana**, no mes.

**Estrategia nueva:**
1. En `resolveCalendarState` (o equivalente), si no viene `view` (o viene inválido), default = `week` (no `month`).
2. `date` por defecto sigue siendo **hoy**.
3. Compatibilidad `year`+`month` sin `view`: si el usuario llega con bookmarks viejos solo de mes, conservar comportamiento de mes cuando `year`/`month` estén presentes sin `view`; si solo abre `/` sin query, usar **semana**.
4. Actualizar tests que asumen `GET /` → mes (p. ej. `calendar.views.test.ts`, docs UI si mencionan default mes).
5. Links de sidebar / “Calendario” / Hoy sin `view` deben aterrizar en semana (o incluir `view=week` explícito).

**Qué queda inválido:** decisión §1 “default: `view=month`”; task 2.1 “default mes + hoy”.
