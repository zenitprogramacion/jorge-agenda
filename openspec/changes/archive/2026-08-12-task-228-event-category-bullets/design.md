## Context

El modal de evento (`event-modal.ejs`) usa un `<select>` para `categoryId`. Tras task-219 la categoría es opcional (“Sin categoría”). El PO (task-228) quiere chips horizontales con color + nombre en lugar del desplegable. No hay cambio de API ni de persistencia.

## Goals / Non-Goals

**Goals:**
- Reemplazar el select por un grupo de chips horizontales (selección única) con color y nombre.
- Incluir chip “Sin categoría”; preselección al editar/crear.
- Accesible por teclado (radios o rol radiogroup).
- Actualizar contrato UI del modal.

**Non-Goals:**
- Cambios en `/api/events` o modelo.
- CRUD de categorías / paleta de la sección categorías.
- Estilo de chips del grid del calendario.

## Decisions

### 1. Markup: radios estilizados como chips
- **Elección:** `<input type="radio" name="eventCategory">` ocultos + label visual tipo chip (dot de color + texto), en un contenedor flex con wrap.
- **Por qué:** Selección única nativa, accesible, sin JS de estado aparte; coherente con la paleta de categorías (task-219).
- **Alternativa:** botones con `aria-pressed` — más JS; descartado.

### 2. Valores
- Valor del radio = `categoryId` o `""` para “Sin categoría”.
- `calendar.js` lee el radio marcado al armar el payload (`null` si vacío); al abrir edición marca el radio correspondiente.

### 3. Estilo visual
- Chips con borde sutil, radio pequeño (DESIGN soft shapes); estado selected con borde/outline primario o énfasis claro.
- Dot de color a la izquierda del nombre; “Sin categoría” con color neutro (`UNCATEGORIZED_COLOR` / slate).
- Evitar `rounded-full` exagerado y look de “pill cluster” decorativo; priorizar legibilidad en el modal.

### 4. Sin select residual
- Eliminar el `<select id="event-category">` por completo para no dejar UI duplicada.

## Risks / Trade-offs

- [Muchas categorías → wrap denso] → Mitigación: flex-wrap + gap; chips compactos (`body-sm`).
- [JS aún apunta al select] → Mitigación: actualizar `buildPayload` / `openEdit` / `resetForm` en la misma tarea.
- [Confusión con chips del calendario] → Mitigación: clases distintas (p. ej. `.category-choice-chip`).

## Migration Plan

1. Branch `feature/task-228-event-category-bullets`.
2. Cambiar partial + JS + CSS; verificar modal create/edit.
3. Actualizar `ui-layout-contract.md`.
4. Rollback: revertir commit de UI.

## Open Questions

- Ninguna (PO confirmó: selección única, “Sin categoría”, disposición horizontal).
