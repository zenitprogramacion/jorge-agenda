## Why

Schedder aún no permite gestionar eventos: solo existe el shell mínimo. La task 213 de ZenTao pide un CRUD de eventos con vista de calendario (no listado) y creación/edición por modal, para que el usuario organice su agenda de forma usable desde el primer flujo de valor del producto.

## What Changes

- Persistir **categorías** y **eventos** en MySQL (migraciones + seed de categorías base).
- Exponer **CRUD de eventos** y listado de categorías según `docs/api-spec.yml`.
- Reemplazar la home mínima por una **vista de calendario** (al menos mes o semana) que muestre los eventos del periodo.
- Crear y editar eventos en **modal** (única vía de UI; sin páginas HTML separadas ni enlace de navegación a create fuera del modal).
- Clic en día vacío abre el modal con la fecha prellenada.
- **Leyenda de categorías** (nombre + color) siempre visible en cualquier resolución; no se pierde al compactar.
- **Hover** en el chip del evento: muestra descripción, hora inicial y hora final.
- Eliminar eventos **siempre con confirmación**.
- Textos visibles de la UI en **español latino** (categorías: Trabajo, Social, Personal, Urgente); identificadores internos en inglés.
- Fechas/horas de eventos: **mostrar y persistir en la misma zona horaria local** (sin convertir a UTC al guardar en BD).
- Fuera de este change: login/usuarios, recurrencia, invitados, recordatorios, adjuntos, drag & drop, sync externos.

## Capabilities

### New Capabilities
- `event-management`: Crear, consultar, actualizar y eliminar eventos con validación de fechas (zona local en UI y BD), día completo y categoría.
- `calendar-view`: Mostrar eventos en vista de calendario, navegar periodos, abrir create/edit por modal (incl. prefill al clic en día vacío) y confirmar borrado.

### Modified Capabilities
- (ninguna — no hay specs principales aún en `openspec/specs/`)

## Impact

- Código: `src/` (models, controllers, routes, views EJS, public CSS/JS), `db/migrations/`, `db/seeds/`.
- API: endpoints de `docs/api-spec.yml` (`/api/events`, `/api/categories`).
- Docs: `docs/data-model.md`, `docs/api-spec.yml`, `docs/development_guide.md` (incl. `APP_TIMEZONE` y scripts `db:migrate` / `db:seed`).
- Dependencias: posibles scripts de migración/seed; testing con `vitest` + `supertest` (añadir si aún no están en el arranque mínimo).
- ZenTao: task-213 (intención de negocio ya enriquecida).
