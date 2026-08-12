## Context

Schedder ya tiene CRUD de eventos y vista de calendario (`event-management`, `calendar-view`). El listado API exige `from`/`to` y el model solo filtra por solape temporal — no hay búsqueda por título. La task 230 (ZenTao) cierra el alcance de negocio: solo título, todos los eventos, sin mínimo de caracteres, al elegir resultado abrir detalle.

Baseline de implementación: código de eventos/calendario ya presente en la línea principal del producto (no el bootstrap mínimo local si está desfasado).

## Goals / Non-Goals

**Goals:**
- Buscar eventos por coincidencia en `title` sobre toda la agenda.
- Contrato HTTP documentado en `docs/api-spec.yml`.
- UI de buscador en el calendario con resultados (título + fecha/hora) y apertura del modal de detalle.
- Tests unitarios + verificación curl + E2E según pasos obligatorios OpenSpec.

**Non-Goals:**
- Buscar en descripción, lugar u otros campos.
- Limitar resultados a la vista mes/semana/día actual.
- Mínimo de caracteres, historial, operadores avanzados.
- Cambiar filtros de categoría del sidebar.
- Full-text MySQL (`FULLTEXT`) o motor de búsqueda externo.

## Decisions

### 1. Extender `GET /api/events` con query `q` (no endpoint nuevo)

- **Elección:** parámetro opcional `q` (string) en `GET /api/events`.
- **Reglas de validación:**
  - Si `q` está presente y, tras trim, no está vacío → modo búsqueda por título; `from`/`to` **no** son obligatorios (se ignoran si vienen).
  - Si `q` está ausente o solo whitespace → modo listado por rango actual (`from`/`to` obligatorios).
- **Rationale:** reutiliza el mismo recurso y serialización de `Event`; evita un path paralelo.
- **Alternativa descartada:** `GET /api/events/search` — más claro semánticamente, pero duplica wiring/controller y no aporta valor con un solo criterio.

### 2. Coincidencia: substring case-insensitive solo en `title`

- SQL: `LOWER(title) LIKE LOWER(?)` con patrón `%término%`, escapando `%` y `_` del input del usuario.
- Orden: `start_at ASC` (más próximo primero ayuda a distinguir homónimos).
- Límite duro de resultados (p. ej. **25**) para no inundar la UI; documentar en API.
- **Alternativa descartada:** `FULLTEXT` — overkill para volumen de agenda personal y despliegue local.

### 3. Índice opcional en `title`

- **Elección:** no migrar índice en este change salvo que las pruebas muestren necesidad; con LIKE leading-wildcard el índice B-tree no ayuda igual.
- Documentar en `data-model.md` solo si se añade algo; si no, dejar nota en design (esta) de que el volumen esperado es bajo.

### 4. UI: control en toolbar del calendario + panel de resultados

- Campo `input` (Bootstrap `form-control`) etiquetado en español (“Buscar eventos…”).
- Ubicación preferida: **toolbar del calendario** (junto a navegación temporal / “Nuevo evento”), alineada al uso actual; si el header del layout contract ya concentra nav, integrar ahí sin romper el shell.
- Resultados: lista/dropdown bajo el campo (Level 3 overlay ligero: menú/lista, no modal nuevo).
- Cada ítem: título, fecha/hora (o “Todo el día”), color/nombre de categoría si está disponible en la respuesta.
- Clic → reutilizar `openEdit(eventId)` / modal existente.
- Input vacío o limpiado → ocultar resultados (sin llamar API o con no-op).
- Desde el primer carácter: debounce corto (~200–300 ms) solo para no martillar el API; el requisito de negocio es “sin mínimo”, no “sin debounce”.
- Vacío de coincidencias: mensaje claro (“No se encontraron eventos”).

### 5. Respuesta API

- Mismo shape de `Event` (y categoría embebida si el listado actual ya la incluye / JOIN existente).
- Si el listado por rango hoy no incluye nombre/color de categoría, enriquecer la búsqueda lo mínimo necesario para distinguir resultados en UI (JOIN a `categories` o campo ya usado en chips).

## Risks / Trade-offs

- [LIKE `%q%` sin índice útil] → Mitigación: límite de filas; volumen de agenda personal esperado bajo.
- [Confusión `q` + `from`/`to` a la vez] → Mitigación: documentar que con `q` no vacío el rango se ignora; tests de contrato.
- [Debounce percibido como “mínimo de caracteres”] → Mitigación: debounce solo temporal; primer carácter tras debounce sí busca.
- [Working tree en bootstrap desfasado] → Mitigación: Step 0 de tasks crea `feature/task-230-event-search` desde la base con CRUD/calendario ya integrados.

## Migration Plan

1. Implementar model + validator + controller + tests.
2. Actualizar `docs/api-spec.yml`.
3. Añadir UI/JS y E2E.
4. Sin migración de datos; rollback = revert del change (API y UI).

## Open Questions

- (ninguna de negocio — cerradas en ZenTao task-230)
- Detalle de si la respuesta de búsqueda debe incluir `categoryName`/`categoryColor` o reutilizar el shape actual: decidir en implementación según lo que ya exponga `listEvents`.
