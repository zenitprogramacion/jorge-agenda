# UI Layout Contract — Schedder

SSOT **estructural** de la interfaz. Define el shell, las zonas y los patrones de página. El **estilo** visual (colores, tipografía, componentes) vive en [`DESIGN.md`](./DESIGN.md); el **cómo** implementarlo con Bootstrap en [`../frontend-standards.md`](../frontend-standards.md).

## 1. Shell de la aplicación

Modelo **Fixed-Fluid**: sidebar de ancho fijo + área principal fluida.

```
┌─────────────────────────────────────────────────────────┐
│ Header (height: 64px, fijo)                              │
│  [logo] [< Hoy >]  [Mes|Semana|Día]        [+ Evento]   │
├───────────────┬─────────────────────────────────────────┤
│ Sidebar       │ Main (fluido)                            │
│ (width: 280px)│                                          │
│               │   Vista de calendario activa            │
│ - Mini calen. │   (month / week / day)                  │
│ - Categorías  │                                          │
│ - Filtros     │                                          │
│               │                                          │
└───────────────┴─────────────────────────────────────────┘
```

- **Header** (`header_height: 64px`): navegación temporal (Hoy, anterior/siguiente), selector de vista (Mes/Semana/Día) y acción primaria "Nuevo evento".
- **Sidebar** (`sidebar_width: 280px`, fondo `surface-subtle`): mini-calendario de navegación, lista de categorías con toggle de visibilidad y filtros. Colapsa en Compact Desktop.
- **Main** (fondo `surface-page` blanco): contiene la vista de calendario activa. Padding de contenedor `24px`.

## 2. Zonas y responsabilidades

| Zona | Contenido | Notas |
|------|-----------|-------|
| Header | Navegación de fecha, selector de vista, CTA primaria | Siempre visible; fija arriba |
| Sidebar | Mini-calendario, categorías, filtros | Container-based hierarchy (tint sutil) |
| Main | Grid del calendario | Área fluida, ocupa el ancho restante |
| Overlay | Modal de evento (crear/editar/ver) | Borde 1px + sombra ambiental suave |

## 3. Patrones de página

### 3.1 Vista de calendario (Mes / Semana / Día)
- **Grid de calendario** con gutter de "borde interno" de `1px` (estilo herramienta de productividad).
- Celdas con altura mínima consistente; la celda de "hoy" resaltada con tint azul sutil o header de fecha coloreado.
- Los eventos se muestran como **event chips** (ver `DESIGN.md` §Components).
- Navegación entre periodos vía header (no recarga completa si hay JS; fallback a navegación por URL con querystring de fecha).

### 3.2 Formulario de evento (modal)
- Se abre como overlay (Level 3) desde "Nuevo evento" o al hacer clic en un chip/celda.
- Campos: título, descripción, inicio, fin, día completo, ubicación, categoría.
- Acciones: Guardar (primaria), Cancelar (secundaria); Eliminar (solo en edición, estilo de error).
- Funciona también como página `/events/:id/edit` (fallback sin JS).

### 3.3 Estado vacío y errores
- Día sin eventos: celdas vacías consistentes (no mensajes intrusivos).
- Error de carga: vista de error con Bootstrap dentro de `<main>`, sin romper el shell.

## 4. Breakpoints estructurales

| Rango | Comportamiento |
|-------|----------------|
| Desktop `1280px+` | Sidebar completo + main |
| Compact `1024–1279px` | Sidebar colapsa a iconos u oculto; main ocupa el ancho |
| `< 1024px` | Best-effort: sidebar oculto por defecto, accesible por toggle |

## 5. Ritmo y espaciado (de `DESIGN.md`)

- Margen de contenedores principales: `24px`.
- Espaciado interno pequeño: incrementos de `8px`.
- Separación de secciones lógicas: `24px`.
- Gutter del grid del calendario: `1px`.

> Cualquier cambio en zonas, anchos fijos o patrones de página se documenta aquí primero; los cambios puramente visuales van en `DESIGN.md`.
