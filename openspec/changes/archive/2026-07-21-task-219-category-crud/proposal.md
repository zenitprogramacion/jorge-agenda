## Why

Hoy Schedder solo lista categorías fijas; el usuario no puede crear, editar ni eliminar las suyas. La task 219 pide un CRUD de categorías en una sección aparte, con color desde paleta y reglas claras de borrado frente a eventos futuros vs pasados, para organizar la agenda sin romper eventos históricos.

## What Changes

- Añadir **sección aparte** de gestión de categorías (listar, crear, editar, eliminar) con UI en español latino.
- Selección de color **solo desde una paleta** (no color libre).
- **BREAKING (modelo/API):** `events.category_id` pasa a ser **opcional** (nullable); un evento puede existir sin categoría.
- Regla de borrado de categoría:
  - Si hay **eventos futuros** asociados → **bloquear** el borrado (mensaje claro).
  - Si solo hay **eventos pasados** (o ninguno) → **permitir** borrar la categoría; los eventos **no se eliminan** y quedan **sin categoría**.
- En el modal de edición de evento, permitir **asignar (o quitar) categoría** a eventos sin categoría.
- Actualizar leyenda del calendario y selector de categoría cuando cambien las categorías.
- Categorías base (Trabajo, Social, Personal, Urgente) se comportan como cualquier otra (editables/eliminables con la misma regla).
- Fuera de alcance: reordenar por arrastre, multi-usuario, import/export, reasignación automática a otra categoría al borrar, selector de color libre.

## Capabilities

### New Capabilities
- `category-management`: CRUD de categorías (sección dedicada), paleta de colores, validación de nombre, y borrado condicionado por eventos futuros/pasados dejando eventos sin categoría.

### Modified Capabilities
- `event-management`: Categoría opcional en eventos; creación/actualización permiten `categoryId` nulo; eventos sin categoría siguen siendo listables y editables.
- `calendar-view`: Mostrar eventos sin categoría de forma neutra; leyenda refleja categorías dinámicas; acceso/navegación a la sección de categorías.

## Impact

- Código: models/controllers/routes de categorías; migración SQL; vista/sección de categorías; modal de evento y chips del calendario; JS de paleta y CRUD.
- API: ampliar `/api/categories` (POST/PUT/DELETE) y relajar `categoryId` en eventos (`docs/api-spec.yml`).
- Docs: `docs/data-model.md`, `docs/api-spec.yml`, `docs/design/ui-layout-contract.md`, posiblemente `frontend-standards.md` (paleta editable).
- ZenTao: task-219 (intención de negocio enriquecida).
