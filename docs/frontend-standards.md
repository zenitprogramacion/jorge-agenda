---
description: Estándares de frontend para Schedder (vistas EJS + Bootstrap 5, tokens de diseño).
alwaysApply: false
---

# Frontend Standards — Schedder

SSOT de implementación de la UI. El **qué** visual vive en [`design/DESIGN.md`](./design/DESIGN.md) (sistema "Lumina Desktop") y la **estructura** en [`design/ui-layout-contract.md`](./design/ui-layout-contract.md). Este documento define **cómo** se implementa con Bootstrap 5 y la **equivalencia token → Bootstrap**.

## 1. Enfoque técnico

- Vistas **renderizadas en servidor** con EJS; sin framework SPA.
- **Bootstrap 5** como base de estilos y grid (vía `src/public` o CDN en desarrollo).
- JavaScript del lado del cliente mínimo y sin build pesado: vanilla JS para interacciones del calendario (navegar mes/semana, abrir modal de evento).
- Progressive enhancement: las acciones principales (crear/editar/eliminar evento) funcionan con formularios HTML aunque JS falle.

## 2. Bootstrap + tokens de diseño

Bootstrap se personaliza en `src/public/css/theme.css` para respetar `DESIGN.md`. Dos capas:

1. **Variables CSS** (`--bs-*` y tokens propios) — fuente de verdad en runtime.
2. **Clases utilitarias Bootstrap** — preferidas en las vistas EJS; CSS propio solo cuando Bootstrap no cubre el caso.

### 2.1 Plantilla base de `theme.css`

```css
:root {
  /* --- Colores Bootstrap ← DESIGN.md --- */
  --bs-primary: #004ac6;
  --bs-primary-rgb: 0, 74, 198;
  --bs-secondary: #505f76;
  --bs-secondary-rgb: 80, 95, 118;
  --bs-danger: #ba1a1a;
  --bs-body-bg: #f7f9fb;
  --bs-body-color: #191c1e;
  --bs-border-color: #c3c6d7;
  --bs-border-radius: 0.25rem;       /* rounded DEFAULT */
  --bs-border-radius-sm: 0.125rem;   /* rounded.sm */
  --bs-border-radius-lg: 0.5rem;     /* rounded.lg */
  --bs-border-radius-xl: 0.75rem;    /* rounded.xl */
  --bs-border-radius-pill: 9999px;   /* rounded.full */

  /* --- Superficies (tokens propios) --- */
  --surface: #f7f9fb;
  --surface-dim: #d8dadc;
  --surface-bright: #f7f9fb;
  --surface-container-lowest: #ffffff;
  --surface-container-low: #f2f4f6;
  --surface-container: #eceef0;
  --surface-container-high: #e6e8ea;
  --surface-container-highest: #e0e3e5;
  --surface-page: #ffffff;
  --surface-subtle: #f1f5f9;
  --on-surface: #191c1e;
  --on-surface-variant: #434655;
  --outline: #737686;
  --outline-variant: #c3c6d7;

  /* --- Categorías de evento --- */
  --event-work: #2563eb;
  --event-social: #16a34a;
  --event-personal: #ea580c;
  --event-urgent: #dc2626;

  /* --- Layout --- */
  --sidebar-width: 280px;
  --header-height: 64px;
  --container-padding: 24px;
  --stack-sm: 8px;
  --stack-md: 16px;
  --stack-lg: 24px;
}

body { font-family: 'Inter', sans-serif; background: var(--bs-body-bg); color: var(--bs-body-color); }
h1, h2, h3, .display, .headline { font-family: 'Manrope', sans-serif; }
```

### 2.2 Equivalencia: colores

| Token `DESIGN.md` | Valor | Variable CSS / Bootstrap | Clase utilitaria típica |
|-------------------|-------|--------------------------|-------------------------|
| `primary` | `#004ac6` | `--bs-primary` | `text-primary`, `bg-primary`, `btn-primary`, `border-primary` |
| `primary-container` | `#2563eb` | `--event-work` (también color Work) | clase propia `.bg-event-work` / estilo inline controlado |
| `on-primary` | `#ffffff` | implícito en `btn-primary` | `text-white` |
| `secondary` | `#505f76` | `--bs-secondary` | `text-secondary`, `btn-outline-secondary` |
| `secondary-container` | `#d0e1fb` | token propio `--secondary-container` | fondo sutil / badges |
| `tertiary` / `tertiary-container` | `#943700` / `#bc4800` | tokens propios (acento) | uso excepcional; no mapean a `bs-*` por defecto |
| `error` | `#ba1a1a` | `--bs-danger` | `text-danger`, `btn-danger`, `alert-danger` |
| `error-container` | `#ffdad6` | token propio | fondo de alertas suaves |
| `background` / `surface` | `#f7f9fb` | `--bs-body-bg`, `--surface` | `bg-body` |
| `surface-container-lowest` | `#ffffff` | `--surface-page` | main blanco (`bg-white` o var) |
| `surface-variant` / `surface-container-highest` | `#e0e3e5` | `--surface-container-highest` | fondos de celdas / hover |
| `on-surface` | `#191c1e` | `--bs-body-color` | `text-body` |
| `on-surface-variant` | `#434655` | token propio | `text-body-secondary` (aprox.) |
| `outline` | `#737686` | token propio | bordes secundarios |
| `outline-variant` | `#c3c6d7` | `--bs-border-color` | `border`, `border-*` |

**Categorías de evento** (colores base DESIGN; la UI permite más desde la paleta en `category-palette.ts`):

| Categoría | Token / valor | Variable CSS | Uso en vistas |
|-----------|---------------|--------------|---------------|
| Work | `#2563EB` | `--event-work` | chip + borde izquierdo |
| Social | `#16A34A` | `--event-social` | idem |
| Personal | `#EA580C` | `--event-personal` | idem |
| Urgent | `#DC2626` | `--event-urgent` | idem |
| (custom / paleta) | allowlist en `src/config/category-palette.ts` | inline `--chip-color` | swatches + chips |
| Sin categoría | `#64748B` | neutro | `.event-chip-uncategorized` |

### 2.3 Equivalencia: tipografía

| Token `DESIGN.md` | Familia | Tamaño / peso | Bootstrap / CSS |
|-------------------|---------|---------------|-----------------|
| `display-lg` | Manrope | 36px / 700 / lh 44px | clase propia `.display-lg` (Bootstrap `display-4` es más grande; no usarlo tal cual) |
| `headline-md` | Manrope | 24px / 600 / lh 32px | `h3` personalizado o `.headline-md`; cerca de Bootstrap `h3` |
| `headline-sm` | Manrope | 18px / 600 / lh 24px | `h5` / `.headline-sm` |
| `body-lg` | Inter | 16px / 400 / lh 24px | `fs-6` / body por defecto |
| `body-md` | Inter | 14px / 400 / lh 20px | `small` / `fs-6` ajustado → preferir `.body-md` |
| `body-sm` | Inter | 13px / 400 / lh 18px | clase propia `.body-sm` (densidad del calendario) |
| `label-md` | Inter | 12px / 600 / ls 0.05em | clase propia `.label-md` (headers del sidebar) |
| `label-sm` | Inter | 11px / 500 / lh 14px | clase propia `.label-sm` |

> Bootstrap no tiene escala tipográfica idéntica a Lumina. **Manrope** e **Inter** se cargan por CDN/local; los roles `display-*` / `headline-*` / `body-*` / `label-*` se implementan como clases propias en `theme.css`, no forzando `display-1`…`display-6` de Bootstrap.

### 2.4 Equivalencia: radios (`rounded`)

| Token `DESIGN.md` | Valor | Variable Bootstrap | Clase Bootstrap |
|-------------------|-------|--------------------|-----------------|
| `rounded.sm` | `0.125rem` (2px) | `--bs-border-radius-sm` | `rounded-sm` — chips pequeños en grid |
| `rounded.DEFAULT` | `0.25rem` (4px) | `--bs-border-radius` | `rounded` — botones, inputs, chips estándar |
| `rounded.md` | `0.375rem` (6px) | (sin equivalente BS por defecto) | clase propia `.rounded-md` o `style` vía var |
| `rounded.lg` | `0.5rem` (8px) | `--bs-border-radius-lg` | `rounded-lg` — cards / paneles |
| `rounded.xl` | `0.75rem` (12px) | `--bs-border-radius-xl` | `rounded-xl` (BS 5.3+) |
| `rounded.full` | `9999px` | `--bs-border-radius-pill` | `rounded-pill` / `rounded-circle` (avatars) |

### 2.5 Equivalencia: espaciado (`spacing`)

| Token `DESIGN.md` | Valor | Uso | Bootstrap / CSS |
|-------------------|-------|-----|-----------------|
| `sidebar_width` | `280px` | ancho sidebar | `var(--sidebar-width)` en layout (no hay clase BS) |
| `header_height` | `64px` | alto header | `var(--header-height)` |
| `grid_gutter` | `1px` | bordes internos del calendario | CSS propio (no `g-*` de Bootstrap) |
| `container_padding` | `24px` | margen de contenedores | `p-4` ≈ 1.5rem (24px) si el root es 16px; o `var(--container-padding)` |
| `stack_sm` | `8px` | ritmo interno pequeño | `gap-2` / `mb-2` / `p-2` (0.5rem) |
| `stack_md` | `16px` | ritmo medio | `gap-3` / `mb-3` / `p-3` (1rem) |
| `stack_lg` | `24px` | separación de secciones | `gap-4` / `mb-4` / `p-4` (1.5rem) |

### 2.6 Equivalencia: elevación y componentes

| Concepto `DESIGN.md` | Implementación Bootstrap / CSS |
|----------------------|--------------------------------|
| Level 0 Surface | `bg-white` / `--surface-page` en `<main>` |
| Level 1 Foundation (sidebar/header) | fondo `--surface-subtle` (`#F1F5F9`); sin sombra |
| Level 2 Interaction (hover) | `.table-hover` / clase propia con wash gris o borde inset 1px |
| Level 3 Overlay (modal/dropdown) | `modal`, `dropdown-menu` + borde `1px solid #E2E8F0` + sombra suave (`box-shadow: 0 4px 12px rgba(0,0,0,.05)`) |
| Botón primario | `btn btn-primary` |
| Botón secundario | `btn btn-outline-secondary` |
| Botón ghost | `btn btn-link` o clase `.btn-ghost` (sin borde hasta hover) |
| Input 36px | `form-control form-control-sm` ajustado a `height: 36px` en `theme.css` |
| Event chip | partial EJS + CSS: fondo `color-mix(in srgb, var(--event-*) 10%, white)` + `border-left: 4px solid var(--event-*)` + `rounded` / `rounded-sm` |
| Side nav activo | clase propia `.nav-link.active` con tint + barra vertical izquierda |
| Celda "hoy" | clase `.is-today` con tint azul sutil |

Reglas:
- **No** hardcodear colores en las vistas; usar variables o clases mapeadas arriba.
- Preferir clases Bootstrap cuando la equivalencia exista; si no, clase propia en `theme.css` nombrada como el token (`body-sm`, `label-md`, `rounded-md`).
- Elevación por capas tonales y borde de 1px; evitar sombras pesadas.

## 3. Componentes clave

| Componente | Implementación |
|------------|----------------|
| Event chip | Fondo al 10% del color de categoría + borde izquierdo 4px del color pleno; texto legible |
| Botón primario | `btn btn-primary` |
| Botón secundario | `btn btn-outline-secondary` |
| Botón ghost | `.btn-ghost` / `btn btn-link` |
| Input | `form-control` altura 36px; borde → primario en `:focus` |
| Side navigation | Estado activo con tint + indicador vertical; iconos 20px |
| Celda de calendario | Altura mínima consistente; "hoy" con tint azul sutil |

Categorías: Work / Social / Personal / Urgent (colores fijos de `DESIGN.md`).

## 4. Estructura de vistas (EJS)

```
src/views/
├── layouts/
│   └── main.ejs         # shell: header + sidebar + <main> (ver ui-layout-contract.md)
├── partials/
│   ├── header.ejs
│   ├── sidebar.ejs
│   ├── calendar-toolbar.ejs
│   └── event-chip.ejs
├── calendar/
│   ├── month.ejs
│   ├── week.ejs
│   └── day.ejs
└── events/
    ├── form.ejs         # crear/editar
    └── show.ejs
```

- Layout único reutilizable; las páginas inyectan su contenido en `<main>`.
- Partials para elementos repetidos (chip de evento, header de fecha, sidebar).
- Escapar siempre datos de usuario con `<%= %>`.

## 5. Accesibilidad y responsive

- Contraste conforme a `DESIGN.md`; foco visible en elementos interactivos.
- Etiquetas `label` asociadas a cada input; navegación por teclado en el calendario.
- Breakpoints: Desktop `1280px+` (sidebar completo); Compact `1024–1279px` (sidebar colapsa). Móvil es best-effort.
  - Nota: los breakpoints de Lumina **no** coinciden con los de Bootstrap (`lg` 992px, `xl` 1200px, `xxl` 1400px). El shell usa media queries propias alineadas a `ui-layout-contract.md`.

## 6. Convenciones

- Clases utilitarias de Bootstrap primero; CSS propio solo para lo que Bootstrap no cubra, en `theme.css`.
- Nada de estilos inline salvo valores dinámicos (p. ej. color de categoría desde DB).
- Texto visible de la UI en español latino; identificadores de clases/ids en inglés.
