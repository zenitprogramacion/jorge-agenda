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

Una categoría agrupa muchos eventos. Un evento pertenece a exactamente una categoría.

## 2. Entidades

### 2.1 `categories`

Categorías de eventos. Los cuatro valores base provienen de `design/DESIGN.md`.

| Columna | Tipo | Restricciones | Descripción |
|---------|------|---------------|-------------|
| `id` | `INT UNSIGNED` | PK, AUTO_INCREMENT | Identificador |
| `name` | `VARCHAR(50)` | NOT NULL, UNIQUE | Nombre visible (ej. "Work") |
| `slug` | `VARCHAR(50)` | NOT NULL, UNIQUE | Clave estable (`work`, `social`, `personal`, `urgent`) |
| `color` | `CHAR(7)` | NOT NULL | Color hex de la categoría (`#2563EB`) |
| `created_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Alta |
| `updated_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE | Última modificación |

Datos semilla (seed):

| slug | name | color |
|------|------|-------|
| `work` | Work | `#2563EB` |
| `social` | Social | `#16A34A` |
| `personal` | Personal | `#EA580C` |
| `urgent` | Urgent | `#DC2626` |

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
| `category_id` | `INT UNSIGNED` | NOT NULL, FK → `categories.id` | Categoría |
| `created_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Alta |
| `updated_at` | `DATETIME` | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE | Última modificación |

Índices:
- `idx_events_start_at (start_at)` — filtro por rango en las vistas de día/semana/mes.
- `idx_events_category_id (category_id)` — filtro por categoría y FK.

Reglas de dominio (validar en service/model):
- `end_at` debe ser **posterior o igual** a `start_at`.
- Para `all_day = 1`, la hora se normaliza al inicio/fin del día.
- Fechas se guardan y se muestran en la **misma zona horaria local** de la aplicación (`APP_TIMEZONE`, wall-clock en `DATETIME`). No se convierte a UTC al persistir.
- `category_id` debe existir; borrar una categoría con eventos está restringido (`ON DELETE RESTRICT`).

## 3. Tipos en el código (TypeScript)

```ts
export interface Category {
  id: number;
  name: string;
  slug: 'work' | 'social' | 'personal' | 'urgent';
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface EventItem {
  id: number;
  title: string;
  description: string | null;
  startAt: Date;
  endAt: Date;
  allDay: boolean;
  location: string | null;
  categoryId: number;
  createdAt: Date;
  updatedAt: Date;
}
```

> Convención: columnas SQL en `snake_case`; propiedades TS en `camelCase`. El mapeo fila↔objeto vive en la capa Model.

## 4. Fuera de alcance (por ahora)

- Usuarios / autenticación y eventos por usuario.
- Eventos recurrentes (reglas RRULE).
- Invitados, recordatorios/notificaciones y adjuntos.

Cuando alguna de estas se vuelva parte del producto, actualizar primero este documento y luego crear la migración correspondiente.
