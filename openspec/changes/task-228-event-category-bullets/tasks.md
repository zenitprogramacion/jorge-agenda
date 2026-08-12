## 0. Branch

- [x] 0.1 Crear y cambiar a la rama `feature/task-228-event-category-bullets`

## 1. UI modal de categoría

- [x] 1.1 Reemplazar el `<select>` de categoría en `event-modal.ejs` por radios estilizados como chips horizontales (color + nombre + “Sin categoría”)
- [x] 1.2 Actualizar `calendar.js` para leer/escribir el chip seleccionado (payload `categoryId` / `null`, preselección en create/edit/reset)
- [x] 1.3 Estilos `.category-choice-chip` (o equivalente) en `theme.css` según DESIGN; estado selected claro; wrap horizontal

## 2. Verificación obligatoria (agente)

- [x] 2.1 Revisar tests existentes afectados (ningún cambio de API esperado; confirmar que no hay regresiones)
- [x] 2.2 Ejecutar suite de tests + verificar DB; reporte en `openspec/changes/task-228-event-category-bullets/reports/` patrón `YYYY-MM-DD-step-2.2-unit-test-and-db-verification.md`
- [x] 2.3 Smoke HTTP/HTML del modal (página calendario contiene chips de categoría, no select); reporte `YYYY-MM-DD-step-2.3-curl-endpoint-testing.md`
- [x] 2.4 E2E (o smoke HTML/JS si no hay Playwright MCP): create/edit con chip, “Sin categoría”, preselección; reporte `YYYY-MM-DD-step-2.4-e2e-testing.md`
- [x] 2.5 Actualizar `docs/design/ui-layout-contract.md` (categoría del modal = chips horizontales, no select)

## 3. Cierre

- [x] 3.1 Revisar criterios de aceptación ZenTao task-228
- [ ] 3.2 Commit con prefijo `task-228:` (cuando el usuario lo pida) y dejar listo para PR
