## Context

Schedder tiene un servidor Express + TypeScript + EJS mínimo (home + shell + ping MySQL). La task 213 exige CRUD de eventos con vista de calendario y modales. El SSOT de dominio ya está en `docs/data-model.md` y el contrato HTTP en `docs/api-spec.yml`; el shell UI en `docs/design/ui-layout-contract.md`.

## Goals / Non-Goals

**Goals:**
- Persistir `categories` y `events` en MySQL 8 (puerto 3307).
- API JSON alineada a `api-spec.yml` + página de calendario usable en el navegador.
- Create/edit por modal Bootstrap; clic en día vacío con fecha prellenada; delete con confirmación.
- UI en español latino; slugs/columnas en inglés.
- Fechas en zona horaria local tanto en pantalla como en `DATETIME` de MySQL (sin persistir UTC).

**Non-Goals:**
- Auth, multi-usuario, recurrencia, invitados, recordatorios, adjuntos, drag & drop, sync externos.
- Implementar las tres vistas (día/semana/mes) obligatoriamente: **mínimo una vista mes** completa; semana/día opcionales si el tiempo alcanza.

## Decisions

### 1. Persistencia: SQL migrations + mysql2 (sin ORM)
- **Elección:** Archivos `db/migrations/001_*.sql`, `002_*.sql` + scripts `npm run db:migrate` / `db:seed`.
- **Por qué:** Coincide con `backend-standards.md` y evita introducir Prisma en este change.
- **Alternativa:** Prisma — más DX, pero cambia el stack acordado.

### 2. Capas MVC
- **Routes** → **Controllers** → **Models** (queries) para CRUD; validación de entrada con **zod**.
- Servicios solo si la lógica de rango/calendario se complica; si no, controller → model.
- **Alternativa:** service layer obligatorio — overkill para CRUD inicial.

### 3. Dual surface: JSON API + HTML calendar
- Endpoints `/api/events` y `/api/categories` para contrato y tests HTTP.
- Ruta de página `/` (o `/calendar`) renderiza EJS del mes; el modal usa fetch a la API o form POST con progressive enhancement.
- **Decisión de UX:** modal create/edit vía Bootstrap Modal + `fetch` a la API (JSON). **Sin** páginas HTML separadas de create/edit en este change.
- **Alternativa descartada (fix):** fallback `/events/new` y `/events/:id/edit` — el PO confirmó que no es necesario.

### 4. Vista de calendario: mes primero
- Grid mes en EJS; query `from`/`to` al listar eventos del mes visible.
- Navegación `?year=&month=` + botón Hoy.
- Clic en celda vacía: abrir modal con `startAt`/`endAt` del día (all-day default o rango horario por defecto 09:00–10:00 en zona local; **persistir esos mismos valores wall-clock** en BD).
- **Alternativa:** librería FullCalendar — más rápida visualmente, pero más peso y menos control del design system; se evita en este change.

### 5. Categorías
- Seed: slugs `work|social|personal|urgent`; `name` puede quedar en inglés en DB; **label UI en español** vía mapa en vista o columna `display` — preferir **mapa en la capa View** (`Work` → `Trabajo`) para no alterar el seed del data-model.
- Colores desde `categories.color` / tokens CSS `--event-*`.

### 6. Zona horaria (local en UI y BD)
- **Elección:** Tratar `start_at` / `end_at` como **hora local de la aplicación** (wall-clock). Lo que el usuario ve y edita se guarda igual en MySQL `DATETIME`, **sin convertir a UTC**.
- Fuente de la zona: variable de entorno `APP_TIMEZONE` (IANA, p. ej. `America/Mexico_City`); por defecto la zona del proceso Node en desarrollo. Documentar en `.env.example` y `development_guide.md`.
- API: aceptar/devolver `date-time` ISO **sin forzar Z/UTC**; si el cliente envía offset, normalizar al wall-clock de `APP_TIMEZONE` antes de persistir.
- **Por qué:** El PO pidió que visualización y persistencia usen la misma zona local (agenda single-user / single-TZ en esta fase).
- **Alternativa descartada:** UTC en BD + conversión en vista (estándar multi-zona, pero contradice el requisito de este change).

### 7. Testing
- Unit: models/validación zod; integración: `supertest` sobre API.
- Añadir `vitest` + `supertest` al proyecto si faltan.
- Reportes de verificación según `docs/openspec-tasks-mandatory-steps.md`.

## Risks / Trade-offs

- [Calendario casero incompleto vs librería] → Mitigación: entregar mes sólido primero; chips simples; no over-engineer.
- [Sin UTC, migrar de zona o multi-usuario futuro rompe semántica] → Mitigación: documentar `APP_TIMEZONE`; fuera de alcance multi-zona; si cambia el TZ de la app, hace falta migración/reescritura explícita.
- [Cliente envía ISO con Z] → Mitigación: normalizar a wall-clock de `APP_TIMEZONE` al validar con zod / en el controller.
- [JS del modal falla] → Mitigación: (retirada) ya no hay fallback HTML; el create/edit es solo modal.
- [Alcance grande para una task] → Mitigación: tareas pequeñas en `tasks.md`; mes obligatorio, semana/día opcionales.

## Migration Plan

1. Crear feature branch `feature/task-213-event-crud-calendar`.
2. Añadir migraciones y seed; correr `db:migrate` / `db:seed` en local.
3. Implementar API → calendario → modales.
4. Rollback: revertir migrate con script down opcional o drop tablas en local; no hay prod aún.

## Open Questions

- Ninguna bloqueante (decisiones de PO ya cerradas en enrich-us). Semana/día quedan como mejora no bloqueante.

### Corrección de Ruta (Fix)

**Motivo:** En esta tarea no hace falta crear/editar eventos fuera del modal, ni mostrar esa opción en la navegación.

**Cambio de estrategia:**
- Create/edit **solo** vía modal Bootstrap + `fetch` a `/api/events` (y botón “+ Evento” / clic en día / chip).
- **Eliminar** rutas HTML de fallback `/events/new`, `POST /events`, `/events/:id/edit`, `POST /events/:id`, la vista `events/form.ejs`, handlers asociados en el controller, y el enlace “Nuevo evento (sin JS)” del sidebar.
- La decisión §3 (progressive enhancement HTML) queda **parcialmente anulada** para create/edit; la API JSON y el calendario EJS se mantienen.

**Código zombie a retirar:** implementación ya hecha de la tarea 3.6 (rutas, vistas, nav).

### Corrección de Ruta (Fix) — leyenda de categorías siempre visible

**Motivo:** Al compactar la pantalla el sidebar se oculta (`theme.css` / contrato Compact Desktop) y el usuario pierde la descripción y colores de categorías (Trabajo, Social, Personal, Urgente).

**Cambio de estrategia:**
- La **leyenda de categorías** (nombre en español + color) MUST permanecer visible en **cualquier resolución** (Desktop, Compact y &lt;1024px).
- No acoplar la leyenda al colapso del sidebar: moverla a una zona siempre montada (p. ej. franja bajo el toolbar del mes / encima del grid en `<main>`, o bloque sticky en el shell que no se oculte con el media query del sidebar).
- El sidebar puede seguir colapsando navegación secundaria; **no** debe ser el único lugar donde viven nombre+color de categoría.
- Actualizar `docs/design/ui-layout-contract.md` para reflejar que la leyenda de categorías es zona persistente (no se oculta en Compact).

**Código a refactorizar:** `src/views/partials/sidebar.ejs` (leyenda), `src/views/calendar/month.ejs`, `src/public/css/theme.css` (`@media max-width: 1279px` que hace `display: none` del sidebar completo).

### Corrección de Ruta (Fix) — hover del evento en calendario

**Motivo:** En el grid del calendario el chip solo muestra título (y a veces hora corta); el usuario necesita ver al pasar el mouse la **descripción**, la **hora inicial** y la **hora final**.

**Cambio de estrategia:**
- Al hacer **hover** (y foco por teclado accesible) sobre un event chip, mostrar un tooltip/popover con:
  - descripción (o texto “Sin descripción” si está vacía),
  - hora de inicio,
  - hora de fin (para día completo: indicar “Todo el día” en lugar de horas puntuales, o el rango del día).
- Preferir tooltip nativo enriquecido (`title` no basta si hay saltos/descripción larga) o popover Bootstrap / CSS tooltip custom alineado a DESIGN (Level 3 overlay suave).
- El clic en el chip sigue abriendo el modal de edición; el hover no debe bloquear ese click.
- Textos del tooltip en español latino.

**Código a tocar:** `src/views/calendar/month.ejs` (datos en el chip), `src/public/css/theme.css`, opcionalmente `src/public/js/calendar.js` si se usa Bootstrap Popover.
