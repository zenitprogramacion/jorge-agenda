## 0. Branch (MANDATORY - FIRST)

- [x] 0.1 Crear y cambiar a la rama `feature/task-229-calendar-day-week-month`

## 1. Helpers de periodo

- [x] 1.1 Añadir en `datetime.ts` helpers: `startOfWeek` (lunes), `addDays`, `addMonths` (con clamp), y resolución de rango por `view` + `date`
- [x] 1.2 Tests unitarios de los helpers de periodo (semana lunes–domingo, navegación day/week/month, clamp de mes)

## 2. Controller y query

- [x] 2.1 Extender `showCalendar` para resolver `view` (`month|week|day`) + `date` (YYYY-MM-DD), con default mes + hoy; compatibilidad con `year`/`month` sin `date`
- [x] 2.2 Calcular `from`/`to` según modo, cargar eventos con `findEventsInRange`, y renderizar `calendar/month|week|day`
- [x] 2.3 Exponer al template: `view`, `date`, labels de periodo, `prev`/`next`/`today` links con `view`+`date` conservados

## 3. UI: toolbar y vistas

- [x] 3.1 Extraer partial de toolbar (selector Día | Semana | Mes, anterior/siguiente, Hoy, + Evento) reutilizable
- [x] 3.2 Actualizar `month.ejs` para usar toolbar + links con `view=month&date=…`
- [x] 3.3 Crear `week.ejs`: eventos agrupados por día (sin franjas horarias); chips/hover/clic → modal
- [x] 3.4 Crear `day.ejs`: listado de eventos del día (sin franjas); mismo modal
- [x] 3.5 Estilos mínimos en `theme.css` para listados día/semana y estado activo del selector de modo
- [x] 3.6 Ajustar `calendar.js` si hace falta (prefill desde día/semana, selectores de celda/lista)

## 4. Verificación obligatoria (agente — AGENT MUST EXECUTE)

- [x] 4.1 Revisar y actualizar tests existentes afectados (controller/HTML calendar, datetime) (MANDATORY)
- [x] 4.2 Ejecutar suite de tests + verificar estado de DB; reporte en `openspec/changes/task-229-calendar-day-week-month/reports/` patrón `YYYY-MM-DD-step-4.2-unit-test-and-db-verification.md` (MANDATORY — AGENT MUST EXECUTE)
- [x] 4.3 Smoke HTTP/HTML con curl: `GET /`, `GET /?view=week&date=…`, `GET /?view=day&date=…`, cambio de modo conserva `date`; reporte `YYYY-MM-DD-step-4.3-curl-endpoint-testing.md` (MANDATORY — AGENT MUST EXECUTE; restaurar DB si se crean datos)
- [x] 4.4 E2E / smoke UI: selector de modos, navegación, listados, modal create/edit desde día y semana; reporte `YYYY-MM-DD-step-4.4-e2e-testing.md` (MANDATORY — AGENT MUST EXECUTE)
- [x] 4.5 Actualizar documentación técnica: `docs/design/ui-layout-contract.md` (tres modos + toolbar) y `docs/frontend-standards.md` si aplica (MANDATORY)

## 5. Cierre

- [x] 5.1 Revisar criterios de aceptación ZenTao task-229 contra la implementación
- [x] 5.2 Commit con prefijo `task-229:` (cuando el usuario lo pida) y dejar listo para PR

## 6. Fix: reubicar selector de modo (leyenda / arriba del calendario)

- [x] 6.1 Quitar el `calendar-view-switcher` de la toolbar principal; dejar en toolbar solo periodo + nav + Hoy + “+ Evento”
- [x] 6.2 Colocar el selector Día | Semana | Mes en la fila de `category-legend-bar`: derecha, a la altura del label “Categorías”, justo arriba del contenido del calendario; aplicar en month/week/day (partial compartido si aplica)
- [x] 6.3 Ajustar estilos en `theme.css` para esa fila (leyenda izquierda / switcher derecha) sin romper responsive
- [x] 6.4 Actualizar `docs/design/ui-layout-contract.md` con la nueva colocación del selector
- [x] 6.5 Smoke rápido: cambio de modo sigue conservando `date`; selector visible en las tres vistas en la nueva posición

## 7. Fix: modo por defecto = semana

- [x] 7.1 Cambiar default de `view` a `week` cuando no hay query `view` (p. ej. `GET /` → semana + hoy); documentar compat `year`/`month` sin `view` si aplica
- [x] 7.2 Actualizar tests/docs que asumen mes por defecto (`calendar.views.test.ts`, `ui-layout-contract.md` si aplica)
- [x] 7.3 Smoke: `GET /` renderiza vista semana con selector Semana activo; mes/día siguen accesibles por selector
