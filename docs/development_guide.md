# Development Guide — Schedder

Guía de setup local y arranque. Complementa `base-standards.md` y `backend-standards.md`.

## 1. Requisitos

| Herramienta | Versión |
|-------------|---------|
| Node.js | LTS 20+ |
| npm | 10+ (o el que traiga Node) |
| MySQL | 8.0.17 |

## 2. Base de datos (MySQL local)

Configuración de desarrollo acordada:

| Parámetro | Valor |
|-----------|-------|
| Host | `localhost` (`127.0.0.1`) |
| Puerto | `3307` |
| Usuario | `root` |
| Contraseña | `root` |
| Base de datos | `schedder` |

Crear la base de datos:

```sql
CREATE DATABASE IF NOT EXISTS schedder
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
```

> Estas credenciales son solo para desarrollo local. **Nunca** commitear `.env` ni credenciales reales de otros entornos.

## 3. Variables de entorno

Crear un archivo `.env` en la raíz (y mantenerlo en `.gitignore`). Plantilla:

```dotenv
NODE_ENV=development
PORT=3000

DB_HOST=127.0.0.1
DB_PORT=3307
DB_USER=root
DB_PASSWORD=root
DB_NAME=schedder

# Zona horaria local de la app (UI y DATETIME en MySQL usan la misma; no se guarda UTC)
APP_TIMEZONE=America/Mexico_City
```

Publicar un `.env.example` (sin secretos) con las mismas claves para el equipo.

## 4. Instalación y arranque

```bash
# 1. Instalar dependencias
npm install

# 2. Aplicar migraciones (esquema en db/migrations/)
npm run db:migrate

# 3. Cargar datos semilla (categorías base)
npm run db:seed

# 4. Levantar en desarrollo (hot reload)
npm run dev

# App disponible en http://localhost:3000
```

Los scripts están definidos en `package.json` (`dev`, `build`, `start`, `test`, `db:migrate`, `db:seed`).

## 5. Scripts (`package.json`)

| Script | Propósito |
|--------|-----------|
| `dev` | Servidor con recarga en caliente (`tsx watch`) |
| `build` | Compilar TypeScript a `dist/` |
| `start` | Ejecutar la build de producción |
| `test` | Correr la suite (`vitest`) |
| `db:migrate` | Aplicar migraciones SQL en orden (`scripts/db-migrate.mjs`) |
| `db:seed` | Insertar datos semilla (`scripts/db-seed.mjs`) |

Zona horaria: `APP_TIMEZONE` (p. ej. `America/Mexico_City`). Las fechas de eventos se muestran y se guardan en esa zona local (wall-clock en `DATETIME`), sin convertir a UTC.

## 6. Testing

- Framework: `vitest`; HTTP con `supertest`.
- Descripciones de tests en español latino (ver `backend-standards.md` §5).
- Preferir una base de datos de test separada (`schedder_test`) o transacciones con rollback.

## 7. ZenTao

ZenTao ya está configurado en este entorno. El flujo de trabajo (enrich → propose → apply → commit → archive) y la trazabilidad git están descritos en [`zentao-integration.md`](./zentao-integration.md) y [`workflow-ciclo-end-to-end.md`](./workflow-ciclo-end-to-end.md).
