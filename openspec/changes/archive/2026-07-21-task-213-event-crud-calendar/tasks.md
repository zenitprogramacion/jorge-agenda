## 0. Branch

- [x] 0.1 Crear y cambiar a la rama `feature/task-213-event-crud-calendar` desde `main`

## 1. Base de datos y tooling

- [x] 1.1 Añadir scripts `db:migrate` y `db:seed` en `package.json` y utilidades mínimas para aplicar SQL en orden
- [x] 1.2 Crear migración `db/migrations/001_create_categories.sql` según `docs/data-model.md`
- [x] 1.3 Crear migración `db/migrations/002_create_events.sql` (FK, índices `start_at` y `category_id`)
- [x] 1.4 Crear seed de categorías base (`work`, `social`, `personal`, `urgent`) en `db/seeds/`
- [x] 1.5 Ejecutar migrate + seed contra MySQL local (`3307` / `schedder`) y verificar tablas

## 2. Dominio y API (event-management)

- [x] 2.1 Añadir dependencias de testing/validación faltantes (`zod`, `vitest`, `supertest` y tipos)
- [x] 2.2 Implementar tipos y models `categories` / `events` (mysql2, consultas parametrizadas)
- [x] 2.3 Implementar validación zod de `EventInput` y query `from`/`to` (zona local / `APP_TIMEZONE`; sin convertir a UTC al persistir)
- [x] 2.4 Implementar controllers + routes JSON: `GET/POST /api/events`, `GET/PUT/DELETE /api/events/:id`, `GET /api/categories`
- [x] 2.5 Escribir tests unitarios/integración (creación, validación `endAt`, listado por rango, 404, delete) en español latino
- [x] 2.6 Montar routers en `app.ts` y comprobar respuestas de error JSON coherentes

## 3. Calendario y UI (calendar-view)

- [x] 3.1 Reemplazar home por vista de calendario mensual (EJS + shell existente) con navegación mes anterior/siguiente/Hoy
- [x] 3.2 Renderizar event chips con color de categoría y labels en español (Trabajo, Social, Personal, Urgente)
- [x] 3.3 Modal Bootstrap de crear/editar evento (campos del dominio, textos en español) consumiendo la API
- [x] 3.4 Clic en día vacío abre modal de crear con fecha prellenada
- [x] 3.5 Flujo de eliminar con confirmación obligatoria; al confirmar, refrescar el calendario
- [x] ~~3.6 Fallback HTML mínimo create/edit sin JS (`/events/new`, `/events/:id/edit`) — (DESCARTADO) Fix: create/edit solo por modal; retirar en §6~~
- [x] 3.7 Ajustar `theme.css` para chips, modal Level 3 y celdas (hoy / vacío) según DESIGN.md

## 4. Verificación obligatoria (agente)

- [x] 4.1 Revisar y actualizar tests unitarios existentes afectados por el change
- [x] 4.2 Ejecutar suite de tests + verificar estado de DB; guardar reporte en `openspec/changes/task-213-event-crud-calendar/reports/` con patrón `YYYY-MM-DD-step-4.2-unit-test-and-db-verification.md`
- [x] 4.3 Probar endpoints con curl (GET/POST/PUT/DELETE + errores); restaurar DB; documentar en reporte `YYYY-MM-DD-step-4.3-curl-endpoint-testing.md`
- [x] 4.4 E2E en navegador (calendario, modal create con prefill, edit, delete con confirmación/cancelación); restaurar datos; documentar reporte `YYYY-MM-DD-step-4.4-e2e-testing.md`
- [x] 4.5 Actualizar documentación técnica afectada (`docs/development_guide.md` scripts reales; alinear `api-spec.yml` / `data-model.md` si hubo desviaciones justificadas)

## 5. Cierre

- [x] 5.1 Revisar que criterios de aceptación de ZenTao task-213 queden cubiertos
- [x] 5.2 Commit con prefijo `task-213:` (cuando el usuario lo pida) y dejar listo para PR

## 6. Fix — solo modal (retirar fallback HTML)

- [x] 6.1 Quitar de la navegación (sidebar) el enlace “Nuevo evento (sin JS)”
- [x] 6.2 Eliminar rutas HTML create/edit (`/events/new`, `POST /events`, `/events/:id/edit`, `POST /events/:id`) de `home.routes.ts`
- [x] 6.3 Eliminar handlers de formulario HTML en `calendar.controller.ts` y la vista `src/views/events/form.ejs`
- [x] 6.4 Verificar que create/edit siguen funcionando solo por modal (`+ Evento`, clic en día, chip) y que `/events/new` responde 404

## 7. Fix — leyenda de categorías siempre visible

- [x] 7.1 Extraer la leyenda (nombre ES + color) a un partial/zona en `<main>` (o franja sticky) que no dependa del sidebar
- [x] 7.2 Ajustar CSS: al compactar (&lt;1280px) el sidebar puede ocultarse, pero la leyenda de categorías permanece visible
- [x] 7.3 Actualizar `docs/design/ui-layout-contract.md` (leyenda persistente en cualquier breakpoint)
- [x] 7.4 Verificar visualmente Desktop y Compact que Trabajo/Social/Personal/Urgente se ven con su color

## 8. Fix — hover de detalle en event chip

- [x] 8.1 Exponer en el chip del calendario los datos de descripción, hora inicio y hora fin (data attributes o markup del tooltip)
- [x] 8.2 Implementar tooltip/popover al hover (y foco) que muestre descripción + hora inicial + hora final (o “Todo el día” / “Sin descripción”)
- [x] 8.3 Estilizar el tooltip según DESIGN (overlay Level 3) sin impedir el clic que abre el modal de edición
- [x] 8.4 Verificar hover en un evento con y sin descripción, y en evento de día completo
