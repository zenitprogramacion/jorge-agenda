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
│ (width: 280px)│  Toolbar: mes · < Hoy > · + Evento      │
│               │  Leyenda categorías (siempre visible)   │
│ - Navegación  │  Grid calendario                         │
│               │                                          │
└───────────────┴─────────────────────────────────────────┘
```

- **Header** (`header_height: 64px`): marca Schedder.
- **Sidebar** (`sidebar_width: 280px`, fondo `surface-subtle`): navegación secundaria. Colapsa/oculta en Compact Desktop.
- **Main** (fondo `surface-page` blanco): toolbar del mes, **leyenda de categorías persistente**, grid del calendario. Padding `24px`.
- Create/edit de eventos: **solo modal** (no páginas HTML separadas).

## 2. Zonas y responsabilidades

| Zona | Contenido | Notas |
|------|-----------|-------|
| Header | Marca | Siempre visible |
| Sidebar | Navegación | Puede ocultarse en Compact |
| Leyenda de categorías | Nombre ES + color (Trabajo, Social, Personal, Urgente) | **Siempre visible** en cualquier breakpoint; vive en `<main>`, no depende del sidebar |
| Main / grid | Calendario + chips | Área fluida |
| Overlay | Modal de evento + tooltip hover del chip | Level 3 |

## 3. Patrones de página

### 3.1 Vista de calendario (Mes)
- **Grid de calendario** con gutter de "borde interno" de `1px`.
- Celdas con altura mínima consistente; "hoy" con tint azul sutil.
- **Event chips:** hover/foco muestra descripción + hora inicio + hora fin (o “Todo el día” / “Sin descripción”); clic abre modal de edición.
- Navegación de periodo: anterior / Hoy / siguiente.

### 3.2 Formulario de evento (modal)
- Overlay (Level 3) desde “+ Evento”, clic en día vacío (prefill) o chip.
- Campos: título, descripción, inicio, fin, día completo, ubicación, categoría.
- Acciones: Guardar, Cancelar; Eliminar (solo edición, con confirmación).
- **Sin** rutas HTML de fallback create/edit.

### 3.3 Estado vacío y errores
- Día sin eventos: celdas vacías consistentes.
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
