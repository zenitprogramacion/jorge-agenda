---
description: Modelo de datos y dominio de Schedder (eventos, categorías).
alwaysApply: false
---

# Data Model — Schedder

SSOT del modelo de datos. Debe mantenerse consistente con las migraciones en `db/migrations/` y con `api-spec.yml`.

Base de datos: **MySQL 8.0.17**, motor **InnoDB**, charset `utf8mb4`. Identificadores en inglés, `snake_case`, tablas en plural.

## 1. Diagrama de entidades

```
categories (1) ───< (N) events
```

Una categoría agrupa muchos eventos. Un evento puede existir **sin** categoría (`category_id` NULL).

## 2. Entidades

### 2.1 `categories`

Categorías de eventos. Las cuatro base provienen de `design/DESIGN.md`; el usuario puede crear más (CRUD).

| Columna | Tipo | Restricciones | Descripción |
|---------|------|---------------|-------------|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | Identificador |
| `name` | `VARCHAR(50)` | NOT NULL, UNIQUE | Nombre visible (ej. "Work") |
| `slug` | `VARCHAR(50)` | NOT NULL, UNIQUE | Clave estable (`work`, … o slug generado) |
| `color` | `CHAR(7)` | NOT NULL | Color hex de la **paleta fija** (`#2563EB`) |
| `created_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Alta |
| `updated_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE | Última modificación |

Datos semilla (seed):

| slug | name | color |
|------|------|-------|
| `work` | Work | `#2563EB` |
| `social` | Social | `#16A34A` |
| `personal` | Personal | `#EA580C` |
| `urgent` | Urgent | `#DC2626` |

Colores permitidos (paleta): ver `src/config/category-palette.ts` (base DESIGN + índigo, teal, violeta, rosa, ámbar, slate).

### 2.2 `events`

Evento de la agenda mostrado en el calendario.

| Columna | Tipo | Restricciones | Descripción |
|---------|------|---------------|-------------|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | Identificador |
| `title` | `VARCHAR(150)` | NOT NULL | Título del evento |
| `description` | `TEXT` | NULL | Detalle opcional |
| `start_at` | `DATETIME` | NOT NULL | Inicio (zona local de la app; wall-clock) |
| `end_at` | `DATETIME` | NOT NULL | Fin (zona local de la app; wall-clock) |
| `all_day` | `TINYINT(1)` | NOT NULL, DEFAULT 0 | Evento de día completo |
| `location` | `VARCHAR(150)` | NULL | Lugar |
| `category_id` | `INT UNSIGNED` | NULL, FK → `categories.id` | Categoría opcional |
| `created_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Alta |
| `updated_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE | Última modificación |

Índices:
- `idx_events_start_at (start_at)` — filtro por rango en las vistas de día/semana/mes.
- `idx_events_category_id (category_id)` — filtro por categoría y FK.

Reglas de dominio (validar en service/model):
- `end_at` debe ser **posterior o igual** a `start_at`.
- Para `all_day = 1`, la hora se normaliza al inicio/fin del día.
- Fechas se guardan y se muestran en la **misma zona horaria local** de la aplicación (`APP_TIMEZONE`, wall-clock en `DATETIME`). No se convierte a UTC al persistir.
- `category_id` es opcional; si se informa, debe existir.
- Borrar una categoría: **bloqueado** si hay eventos con `end_at >= now`; si solo hay pasados (o ninguno), se elimina y la FK (`ON DELETE SET NULL`) deja esos eventos sin categoría.

## 3. Tipos en el código (TypeScript)

```ts
export interface Category {
  id: number;
  name: string;
  slug: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventItem {
  id: number;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string;
  allDay: boolean;
  location: string | null;
  categoryId: number | null;
  createdAt: string;
  updatedAt: string;
}
```

> Convención: columnas SQL en `snake_case`; propiedades TS en `camelCase`. El mapeo fila↔objeto vive en la capa Model.

## 4. Fuera de alcance (por ahora)

- Usuarios / autenticación y eventos por usuario.
- Eventos recurrentes (reglas RRULE).
- Invitados, recordatorios/notificaciones y adjuntos.

Cuando alguna de estas se vuelva parte del producto, actualizar primero este documento y luego crear la migración correspondiente.
