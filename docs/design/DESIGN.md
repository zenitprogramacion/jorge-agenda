---
name: Lumina Desktop
colors:
  surface: '#f7f9fb'
  surface-dim: '#d8dadc'
  surface-bright: '#f7f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f4f6'
  surface-container: '#eceef0'
  surface-container-high: '#e6e8ea'
  surface-container-highest: '#e0e3e5'
  on-surface: '#191c1e'
  on-surface-variant: '#434655'
  inverse-surface: '#2d3133'
  inverse-on-surface: '#eff1f3'
  outline: '#737686'
  outline-variant: '#c3c6d7'
  surface-tint: '#0053db'
  primary: '#004ac6'
  on-primary: '#ffffff'
  primary-container: '#2563eb'
  on-primary-container: '#eeefff'
  inverse-primary: '#b4c5ff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#943700'
  on-tertiary: '#ffffff'
  tertiary-container: '#bc4800'
  on-tertiary-container: '#ffede6'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dbe1ff'
  primary-fixed-dim: '#b4c5ff'
  on-primary-fixed: '#00174b'
  on-primary-fixed-variant: '#003ea8'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#ffdbcd'
  tertiary-fixed-dim: '#ffb596'
  on-tertiary-fixed: '#360f00'
  on-tertiary-fixed-variant: '#7d2d00'
  background: '#f7f9fb'
  on-background: '#191c1e'
  surface-variant: '#e0e3e5'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 36px
    fontWeight: '700'
    lineHeight: 44px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Manrope
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  sidebar_width: 280px
  header_height: 64px
  grid_gutter: 1px
  container_padding: 24px
  stack_sm: 8px
  stack_md: 16px
  stack_lg: 24px
---

## Brand & Style
The design system for this desktop application focuses on high-density productivity and professional clarity. The brand personality is efficient, reliable, and unobtrusive, acting as a quiet stage for complex scheduling data. 

The design style is **Corporate Modern** with a lean toward **Minimalism**. It prioritizes functional hierarchy over decorative elements. By utilizing significant white space and a systematic grid, the interface reduces cognitive load during intense scheduling tasks. The goal is to evoke a sense of organized calm, transforming the chaotic nature of event management into a structured, manageable workflow.

## Colors
The palette is anchored by a functional Blue primary, used for core actions and "Work" categorization. The system relies heavily on a sophisticated range of Neutrals (Slate/Gray) to define the application's structure without competing with event data.

**Event Categories:**
- **Work:** Primary Blue (#2563EB) - Symbolizes focus and professional tasks.
- **Social:** Green (#16A34A) - Represents community and growth.
- **Personal:** Orange (#EA580C) - Distinguishes individual time with warmth.
- **Urgent:** Red (#DC2626) - Provides immediate visual salience for deadlines.

Use the `background_subtle` for sidebar and navigation backgrounds to create a clear container-based hierarchy against the white `background_page` used for the main calendar grid.

## Typography
This design system utilizes a dual-font strategy. **Manrope** is used for headlines and display text to provide a modern, slightly geometric character that feels premium and refined. **Inter** is utilized for all functional body text, labels, and data-heavy calendar entries due to its exceptional legibility at small sizes and its systematic, neutral tone.

In a desktop context, hierarchy is established through weight and color rather than just size. Use `label-md` for sidebar section headers and `body-sm` for event details within the grid to maximize information density while maintaining readability.

## Layout & Spacing
The layout follows a **Fixed-Fluid hybrid model**. A fixed-width sidebar (280px) houses navigation and secondary calendars, while the main calendar view is fluid, expanding to fill the remaining viewport width.

**Grid Philosophy:**
- **The Calendar Grid:** Uses a 1px "internal border" gutter style to mimic professional productivity tools.
- **Margins:** A standard 24px margin applies to all major page containers to ensure content doesn't feel cramped against the screen edges.
- **Vertical Rhythm:** Use 8px increments for small internal component spacing and 24px for separating major logical sections.

**Breakpoints:**
- **Desktop (Default):** 1280px+ (Full sidebar + main view).
- **Compact Desktop:** 1024px - 1279px (Sidebar collapses to icons or hides).

## Elevation & Depth
This design system utilizes **Tonal Layers** and **Low-Contrast Outlines** rather than heavy shadows to maintain a flat, professional "SaaS" aesthetic. 

- **Level 0 (Surface):** The main background (`#FFFFFF`).
- **Level 1 (Foundation):** Sidebars and Top Navbars use a subtle tint (`#F1F5F9`) to sit "behind" the main content area.
- **Level 2 (Interaction):** Hover states on list items or calendar cells use a subtle gray wash or a 1px inset border.
- **Level 3 (Overlay):** Modals and dropdown menus use a sharp 1px border (`#E2E8F0`) paired with a very soft, high-diffusion ambient shadow (Blur: 12px, Opacity: 5%, Color: Black) to separate them from the grid.

## Shapes
The shape language is **Soft**. A default radius of `4px` (0.25rem) is applied to buttons, input fields, and event chips. This provides a clean, professional look that feels modern without being overly casual or "bubbly."

- **Event Chips:** Use `rounded-sm` (2px) for very small grid items and `rounded-md` (4px) for standard events.
- **Avatars:** Strictly circular (full roundedness) to contrast against the otherwise rectilinear grid.
- **Cards:** Use `rounded-lg` (8px) for larger dashboard widgets or floating panels.

## Components

**Buttons:**
- **Primary:** Solid fill using `primary_color_hex` with white text.
- **Secondary:** Transparent background with `border_default` and `secondary_color_hex` text.
- **Ghost:** No border/background until hover; used for sidebar actions.

**Event Chips:**
- Use a light background (10% opacity of the category color) with a 4px solid left-border of the full-intensity category color. This ensures the color coding is prominent without overwhelming the text readability.

**Input Fields:**
- Desktop-optimized height (36px). 1px border (`#E2E8F0`) that shifts to the primary blue on focus. 

**Side Navigation:**
- Active states should use a subtle background tint and a vertical "active indicator" line on the left. Icons should be sized at 20px for a precise, professional look.

**Calendar Cells:**
- Cells should have a minimum height to ensure empty days are visually consistent. The "Today" cell is highlighted with a very subtle blue tint or a colored date header.