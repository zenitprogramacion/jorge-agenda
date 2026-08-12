## 0. Branch

- [x] 0.1 Crear y cambiar a la rama `feature/task-219-category-crud` desde la base actual limpia (`main` o la rama integrada post-213)

## 1. Base de datos

- [x] 1.1 Crear migración `db/migrations/003_events_category_nullable.sql`: `category_id` nullable + FK `ON DELETE SET NULL`
- [x] 1.2 Ejecutar migrate en MySQL local y verificar que se puede insertar evento con `category_id` NULL

## 2. API y dominio (category-management + event-management)

- [x] 2.1 Ampliar `category.model`: create/update/delete, slugify, conteo de eventos futuros (`end_at >= now` en `APP_TIMEZONE`), allowlist de colores (paleta)
- [x] 2.2 Validadores zod de categoría (name, color en paleta) y relajar `categoryId` opcional/nullable en eventos
- [x] 2.3 Controllers + routes: `POST/PUT/DELETE /api/categories` con regla de borrado (409/400 si hay futuros); mensajes en español
- [x] 2.4 Ajustar `event.model` a `LEFT JOIN` categories y tipos con `categoryId: number | null`
- [x] 2.5 Tests de API: CRUD categorías, color fuera de paleta, delete bloqueado con futuros, delete con solo pasados deja eventos sin categoría, crear/editar evento sin categoría

## 3. UI sección categorías + calendario

- [x] 3.1 Página `GET /categories` (EJS): listado, crear/editar con swatches de paleta, eliminar con confirmación; enlace en sidebar
- [x] 3.2 JS de la sección categorías consumiendo la API (`fetch`)
- [x] 3.3 Modal de evento: categoría opcional (“Sin categoría”); chips neutros para eventos sin categoría; leyenda dinámica
- [x] 3.4 Estilos de paleta/swatches y chip neutro según DESIGN / `theme.css`

## 4. Verificación obligatoria (agente)

- [x] 4.1 Revisar y actualizar tests unitarios existentes afectados por el change
- [x] 4.2 Ejecutar suite de tests + verificar estado de DB; guardar reporte en `openspec/changes/task-219-category-crud/reports/` con patrón `YYYY-MM-DD-step-4.2-unit-test-and-db-verification.md`
- [x] 4.3 Probar endpoints con curl (CRUD categorías + eventos sin categoría + errores de borrado); restaurar DB; documentar en `YYYY-MM-DD-step-4.3-curl-endpoint-testing.md`
- [x] 4.4 E2E en navegador (sección categorías, paleta, borrado bloqueado/permitido, asignar categoría en modal de evento); restaurar datos; documentar `YYYY-MM-DD-step-4.4-e2e-testing.md`
- [x] 4.5 Actualizar documentación técnica (`docs/data-model.md`, `docs/api-spec.yml`, `docs/design/ui-layout-contract.md`, `docs/frontend-standards.md` si aplica paleta)

## 5. Cierre

- [x] 5.1 Revisar que criterios de aceptación de ZenTao task-219 queden cubiertos
- [x] 5.2 Commit con prefijo `task-219:` (cuando el usuario lo pida) y dejar listo para PR
