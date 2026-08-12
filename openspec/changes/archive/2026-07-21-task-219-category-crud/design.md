## Context

Schedder ya tiene CRUD de eventos y calendario (task 213). Las categorías solo se **listan** (`GET /api/categories`); el seed fija Trabajo/Social/Personal/Urgente. El modelo exige `events.category_id NOT NULL` con `ON DELETE RESTRICT`. La task 219 (ZenTao) pide CRUD de categorías en **sección aparte**, color por **paleta**, y borrado: bloquear si hay eventos **futuros**; si solo hay **pasados**, borrar la categoría y dejar esos eventos **sin categoría** (reasignables en el modal de edición).

## Goals / Non-Goals

**Goals:**
- CRUD completo de categorías vía API + página/sección dedicada.
- Paleta fija de colores (allowlist); no selector libre.
- `category_id` nullable; eventos sin categoría visibles y editables.
- Regla de borrado futuro/pasado en zona `APP_TIMEZONE`.
- Leyenda y selectores del calendario reflejan categorías dinámicas.

**Non-Goals:**
- Reordenar por drag, multi-usuario, import/export.
- Reasignar automáticamente a otra categoría al borrar.
- Color picker libre / colores arbitrarios.
- Cambiar el flujo modal-only de eventos (solo relajar categoría opcional).

## Decisions

### 1. Migración: `category_id` nullable + `ON DELETE SET NULL`
- **Elección:** Nueva migración `003_events_category_nullable.sql`: `category_id` `NULL` permitido; FK `ON DELETE SET NULL`.
- **Por qué:** Permite eventos huérfanos de categoría y alinea el borrado con “dejar sin categoría”. La app **igual** valida futuros antes de DELETE.
- **Alternativa:** Mantener `RESTRICT` y solo `UPDATE … SET NULL` en transacción — también válido; SET NULL en FK reduce fricción si el delete SQL ocurre tras nullificar.

### 2. Definición de “evento futuro”
- **Elección:** Un evento es futuro si `end_at >= now` en wall-clock de `APP_TIMEZONE` (mismo criterio de “pasado” del enrich-us: fin ya ocurrido ⇒ pasado).
- **Por qué:** Un evento en curso aún “ocupa” la categoría; solo los completamente terminados permiten liberarla.
- **Alternativa:** Usar `start_at` — más permisivo; descartado frente al supuesto del PO.

### 3. Flujo de DELETE categoría
1. Contar eventos con `category_id = :id` y `end_at >= now`.
2. Si count > 0 → `409` (o `400`) con mensaje en español: no se puede eliminar mientras haya eventos futuros.
3. Si no → en transacción: opcionalmente nullificar pasados (redundante con SET NULL) + `DELETE` categoría.
4. Confirmación en UI antes de llamar al API.

### 4. Slug y nombres de categorías custom
- **Elección:** `slug` sigue siendo `UNIQUE`; para categorías nuevas se genera desde el `name` (slugify ASCII + sufijo numérico si hay colisión). El tipo TypeScript deja de ser un union fijo de 4 valores → `string`.
- **Labels UI:** mapa español solo para slugs base conocidos; el resto muestra `name` tal cual.
- **Alternativa:** quitar slug y usar solo `id`/`name` — más cambio en API/legend; se mantiene slug por compatibilidad.

### 5. Paleta de colores
- **Elección:** Allowlist en código/config (incluir los 4 hex de DESIGN.md + colores adicionales curados, p. ej. índigo, teal, violeta, rosa, ámbar, slate). Validación zod: `color` debe estar en la lista.
- **UI:** swatches/botones de color (radio visual), no `<input type="color">`.
- **Alternativa:** color libre hex — rechazado por el PO.

### 6. Superficie UI: página `/categories`
- **Elección:** Ruta HTML `GET /categories` (EJS) con listado, crear/editar (modal o panel en la misma página) y eliminar con confirmación. Enlace en el sidebar: “Categorías”.
- **API:** `POST/PUT/DELETE /api/categories` (+ `GET` existente); la página usa `fetch` como el calendario.
- **Alternativa:** solo modal desde el calendario — descartado (PO: sección aparte).

### 7. Eventos sin categoría en calendario y modal
- Chip: color neutro (`outline` / slate) y sin etiqueta de categoría o “Sin categoría”.
- Modal: `<select>` de categoría **no required**; opción vacía “Sin categoría”; create/update aceptan `categoryId: null` u omitido.
- Queries de eventos: `LEFT JOIN categories` (hoy es `INNER JOIN`).

### 8. Categorías base
- Editables y eliminables con la misma regla (supuesto del enrich-us). No hay flag `is_system`.

## Risks / Trade-offs

- [Slug enum roto en types/OpenAPI] → Ampliar `Category.slug` a `string` en api-spec y types; actualizar tests.
- [INNER JOIN oculta eventos sin categoría] → Migrar a LEFT JOIN en todas las lecturas.
- [Carrera: evento futuro creado entre check y delete] → Transacción + re-check o bloquear fila; aceptable en single-user.
- [Paleta insuficiente] → Lista ampliable en config; documentar en frontend-standards.
- [FK SET NULL vs lógica app] → App es fuente de la regla de futuros; FK solo asegura integridad referencial.

## Migration Plan

1. Branch `feature/task-219-category-crud`.
2. Aplicar migración `003`; actualizar models/API/UI.
3. Actualizar `docs/data-model.md` y `docs/api-spec.yml`.
4. Rollback local: revertir migración / restaurar backup; no hay prod aún.

## Open Questions

- Ninguna bloqueante (decisiones de PO cerradas en enrich-us).
