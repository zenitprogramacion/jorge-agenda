# UI Layout Contract — Schedder

SSOT **estructural** de la interfaz. Define el shell, las zonas y los patrones de página. El **estilo** visual (colores, tipografía, componentes) vive en [`DESIGN.md`](./DESIGN.md); el **cómo** implementarlo con Bootstrap en [`../frontend-standards.md`](../frontend-standards.md).

## 1. Shell de la aplicación

Modelo **Fixed-Fluid**: sidebar de ancho fijo + área principal fluida.

```
┌─────────────────────────────────────────────────────────┐
│ Header (height: 64px, fijo)                              │
│  [logo]                                    [Calendario] │
├───────────────┬─────────────────────────────────────────┤
│ Sidebar       │ Main (fluido)                            │
│ (width: 280px)│  Toolbar: periodo · < Hoy > · + Evento  │
│               │  Categorías (izq) · Día|Semana|Mes (der)│
│ - Calendario  │  Vista activa (mes / semana / día)      │
│ - Categorías  │                                          │
└───────────────┴─────────────────────────────────────────┘
```

- **Header** (`header_height: 64px`): marca Schedder.
- **Sidebar** (`sidebar_width: 280px`, fondo `surface-subtle`): navegación (Calendario, Categorías). Colapsa/oculta en Compact Desktop.
- **Main** (fondo `surface-page` blanco): toolbar de periodo (navegación + “+ Evento”), **fila de leyenda** con categorías a la izquierda y **selector de modo** (Día | Semana | Mes) a la derecha a la altura del label “Categorías”, luego el contenido según modo — o la sección `/categories`. Padding `24px`.
- Estado de vista: query `?view=month|week|day&date=YYYY-MM-DD` (sesión/URL; no preferencia persistente entre aperturas). **Por defecto** (sin `view`): modo **semana** + fecha de hoy. Bookmarks legacy `?year=&month=` sin `view` siguen en mes.
- Create/edit de eventos: **solo modal** (no páginas HTML separadas).
- Gestión de categorías: **página `/categories`** con modal y paleta de colores.

## 2. Zonas y responsabilidades

| Zona | Contenido | Notas |
|------|-----------|-------|
| Header | Marca | Siempre visible |
| Sidebar | Navegación (Calendario, Categorías) | Puede ocultarse en Compact |
| Leyenda de categorías | Nombre + color + **selector Día\|Semana\|Mes** (derecha, altura del label) | **Siempre visible** en el calendario; vive en `<main>`, justo arriba de la vista |
| Main / calendario | Vista mes (grid), semana o día (listados) + chips | Área fluida; modo vía query `view`+`date` |
| Main / categorías | Listado CRUD + paleta | Ruta `/categories` |
| Overlay | Modal de evento / categoría + tooltip hover | Level 3 |

## 3. Patrones de página

### 3.1 Vista de calendario (Mes / Semana / Día)
- **Selector de modo** (Día | Semana | Mes): en la fila de la leyenda de categorías, **derecha**, a la altura del label “Categorías”, justo arriba del grid/listado. No vive en la toolbar de periodo. Al cambiar de modo se conserva el **día activo** (`date`).
- **Mes:** grid con gutter de "borde interno" de `1px`. Celdas con altura mínima consistente; "hoy" con tint azul sutil.
- **Semana:** columnas o secciones por día (lunes–domingo) con eventos **listados/agrupados** (sin franjas horarias / timeline).
- **Día:** listado de eventos del día activo (sin franjas horarias / timeline).
- **Event chips:** hover/foco muestra descripción + hora inicio + hora fin (o “Todo el día” / “Sin descripción”); clic abre modal de edición.
- Navegación de periodo: anterior / Hoy / siguiente (paso según modo: ±1 día, ±7 días, ±1 mes).
- Create desde celda/columna/listado vacío o “+ Evento” (prefill con el día activo o el día clicado).

### 3.2 Formulario de evento (modal)
- Overlay (Level 3) desde “+ Evento”, clic en día vacío (prefill) o chip.
- Campos: título, descripción, inicio, fin, día completo, ubicación, categoría (**opcional**).
- Categoría: **chips horizontales** (color + nombre), selección única; incluye “Sin categoría”. **No** usar `<select>`.
- Acciones: Guardar, Cancelar; Eliminar (solo edición, con confirmación).
- **Sin** rutas HTML de fallback create/edit.

### 3.3 Sección de categorías (`/categories`)
- Listado de categorías con nombre y color.
- Crear/editar vía modal: nombre + **swatches de paleta** (no color libre).
- Eliminar con confirmación; bloqueo si hay eventos futuros; con solo pasados, eventos quedan sin categoría.

### 3.4 Estado vacío y errores
- Día sin eventos: celdas vacías consistentes.
- Evento sin categoría: chip neutro (`event-chip-uncategorized`).
- Error de carga: vista de error dentro de `<main>`.

## 4. Breakpoints estructurales

| Rango | Comportamiento |
|-------|----------------|
| Desktop `1280px+` | Sidebar + main (con leyenda) |
| Compact `1024–1279px` | Sidebar oculto; **leyenda de categorías sigue visible** en main |
| `< 1024px` | Sidebar oculto; leyenda visible en main |

## 5. Ritmo y espaciado (de `DESIGN.md`)

- Margen de contenedores principales: `24px`.
- Espaciado interno pequeño: incrementos de `8px`.
- Separación de secciones lógicas: `24px`.
- Gutter del grid del calendario: `1px`.

> Cualquier cambio en zonas, anchos fijos o patrones de página se documenta aquí primero; los cambios puramente visuales van en `DESIGN.md`.
