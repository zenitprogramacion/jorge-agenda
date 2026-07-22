---
description: Estándares de backend para Schedder (Node + TypeScript, MVC, MySQL).
alwaysApply: false
---

# Backend Standards — Schedder

SSOT para el desarrollo del backend. Complementa `base-standards.md`.

## 1. Stack

| Aspecto | Elección |
|---------|----------|
| Runtime | Node.js LTS 20+ |
| Lenguaje | TypeScript (modo estricto) |
| Framework HTTP | Express |
| Vistas | EJS (renderizado en servidor) + Bootstrap 5 |
| Base de datos | MySQL 8.0.17 (local: puerto `3307`) |
| Driver DB | `mysql2` (pool de conexiones, consultas parametrizadas) |
| Validación | `zod` para entradas de request |
| Testing | `vitest` (unit) + `supertest` (HTTP) |
| Variables de entorno | `dotenv` + validación al arrancar |

> Estas elecciones son el default acordado. Cambiarlas requiere actualizar este documento primero.

## 2. Arquitectura MVC por capas

```
Request → routes → middlewares → controller → service/model → MySQL
                                     ↓
                                   view (EJS) / JSON
```

| Capa | Carpeta | Responsabilidad | No debe hacer |
|------|---------|-----------------|---------------|
| Routes | `src/routes/` | Mapear método+path a un controlador | Lógica de negocio o SQL |
| Controllers | `src/controllers/` | Leer request, invocar model/service, elegir vista o respuesta | SQL directo, reglas de dominio complejas |
| Services | `src/services/` | Lógica de negocio reutilizable (validaciones de dominio, orquestación) | Detalles de framework HTTP |
| Models | `src/models/` | Acceso a datos (queries `mysql2`) y mapeo a tipos del dominio | Renderizar vistas o leer `req`/`res` |
| Views | `src/views/` | Presentación (EJS + Bootstrap) | Consultas o lógica de negocio |

Reglas:
- El controlador **nunca** escribe SQL; delega en model/service.
- El model **nunca** conoce `req`/`res`.
- Servicios solo cuando la lógica se comparte entre controladores o es no trivial; para CRUD simple, controller → model directo es aceptable.

## 3. Acceso a datos (MySQL)

- Un único pool exportado desde `src/config/db.ts`.
- **Siempre** consultas parametrizadas (`?`), nunca concatenar valores en el SQL.
- Nombres de tablas y columnas en inglés, `snake_case`, tablas en plural (`events`, `categories`).
- Timestamps `created_at` / `updated_at` en cada tabla persistente.
- Fechas de evento almacenadas como wall-clock en zona local de la app (`DATETIME` + `APP_TIMEZONE`); UI y BD usan la misma zona (sin convertir a UTC al guardar).
- Migraciones como archivos SQL versionados en `db/migrations/` con prefijo numérico ordenado (`001_create_categories.sql`, `002_create_events.sql`). Nunca editar una migración ya aplicada; crear una nueva.

Ejemplo de patrón de model:

```ts
import { pool } from '../config/db';
import type { Event } from '../models/types';

export async function findEventById(id: number): Promise<Event | null> {
  const [rows] = await pool.query<EventRow[]>(
    'SELECT * FROM events WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ? mapRowToEvent(rows[0]) : null;
}
```

## 4. Validación y errores

- Validar toda entrada externa (body, params, query) con `zod` en un middleware o al inicio del controlador.
- Un middleware central de manejo de errores traduce excepciones a respuesta:
  - HTML: renderiza vista de error con Bootstrap.
  - API/JSON: `{ "error": { "code", "message" } }` con el status HTTP correcto.
- Códigos: `400` validación, `404` no encontrado, `409` conflicto, `500` inesperado.
- No filtrar stack traces ni detalles internos al cliente en producción.

## 5. Testing (TDD cuando aplique)

- Primero el test que falla, luego el mínimo código para pasarlo.
- Unit: services y models (con DB de test o mocks del pool).
- Integración: rutas HTTP con `supertest` sobre la app Express.
- Nombrar los tests describiendo el comportamiento, en español latino:
  `it('devuelve 404 cuando el evento no existe')`.
- Objetivo de cobertura: alto en lógica de dominio (services/models); las vistas se validan por integración.

## 6. Seguridad

- Credenciales solo en variables de entorno; nunca commitear `.env` (ver `development_guide.md`).
- Consultas parametrizadas siempre (previene inyección SQL).
- Escapar salida en vistas EJS (`<%= %>` escapa; usar `<%- %>` solo con contenido confiable).
- `helmet` para cabeceras seguras y validación estricta de tamaños/tipos de entrada.
- No registrar datos sensibles en logs.

## 7. Convenciones de código

- TypeScript estricto (`strict: true`); prohibido `any` salvo justificación documentada.
- `async/await` (no callbacks anidados).
- Nombres de archivos en `kebab-case`; tipos/clases en `PascalCase`; funciones/variables en `camelCase`.
- Un módulo, una responsabilidad; funciones cortas y con nombre descriptivo en inglés.
