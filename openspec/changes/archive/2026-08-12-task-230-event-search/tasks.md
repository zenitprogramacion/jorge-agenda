## 0. Branch (MANDATORY — FIRST)

- [x] 0.1 Asegurar base con CRUD/calendario (actualizar `main` desde remoto si el working tree está en bootstrap) y crear/cambiar a `feature/task-230-event-search`
- [x] 0.2 Verificar rama actual y que existen `event.model`, API de eventos y vista de calendario

## 1. API y dominio (event-management) — TDD

- [x] 1.1 Escribir tests fallidos: búsqueda por `q` (coincidencias en título, case-insensitive, no descripción/lugar, primer carácter, lista vacía, `q` ignora `from`/`to`, límite de resultados)
- [x] 1.2 Extender validators de query de eventos: modo `q` vs modo rango `from`/`to`
- [x] 1.3 Implementar `findEventsByTitle` (o equivalente) en el model con `LIKE` escapado, orden por `start_at`, límite (p. ej. 25), JOIN categoría si hace falta para UI
- [x] 1.4 Cablear controller `listEvents` para despachar búsqueda vs listado por rango
- [x] 1.5 Hacer pasar los tests de búsqueda; mantener intacto el listado por rango existente

## 2. UI calendario (calendar-view)

- [x] 2.1 Añadir campo de búsqueda en toolbar/header del calendario (copy en español)
- [x] 2.2 Implementar en JS: input → debounce corto → `GET /api/events?q=…` → panel de resultados (título + fecha/hora; vacío claro; limpiar oculta resultados)
- [x] 2.3 Al seleccionar un resultado, abrir el modal de detalle/edición existente (`openEdit`)
- [x] 2.4 Estilos mínimos coherentes con DESIGN / Bootstrap (lista/dropdown Level 3)

## 3. Verificación obligatoria (MANDATORY — AGENT MUST EXECUTE)

- [x] 3.1 Revisar y actualizar tests unitarios existentes afectados por el change (MANDATORY)
- [x] 3.2 Ejecutar suite de tests + verificar estado de DB; guardar reporte en `openspec/changes/task-230-event-search/reports/YYYY-MM-DD-step-3.2-unit-test-and-db-verification.md` (MANDATORY — AGENT MUST EXECUTE)
- [x] 3.3 Probar endpoints con curl (`GET /api/events?q=…`, casos vacíos/errores, y que el listado por rango sigue OK); restaurar DB; reporte `YYYY-MM-DD-step-3.3-curl-endpoint-testing.md` (MANDATORY — AGENT MUST EXECUTE)
- [x] 3.4 E2E en navegador: escribir en buscador, ver resultados / vacío, abrir detalle, limpiar; restaurar datos; reporte `YYYY-MM-DD-step-3.4-e2e-testing.md` (MANDATORY — AGENT MUST EXECUTE)
- [x] 3.5 Actualizar documentación técnica: `docs/api-spec.yml` (parámetro `q`); alinear `data-model.md` / layout solo si hubo desviación justificada (MANDATORY)

## 4. Cierre

- [x] 4.1 Revisar criterios de aceptación ZenTao task-230 cubiertos
- [x] 4.2 Commit con prefijo `task-230:` (solo cuando el usuario lo pida)
