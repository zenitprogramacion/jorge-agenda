---
description: Reglas base del proyecto Schedder. SSOT raíz para todos los agentes.
alwaysApply: true
---

## 1. Resumen del proyecto

**Schedder** es una aplicación web de **gestión de eventos a manera de agenda**, con un **calendario** como vista central. Permite crear, editar, categorizar y consultar eventos (por día, semana y mes) para organizar el trabajo y las actividades personales.

| Aspecto | Elección |
|---------|----------|
| Runtime | Node.js (LTS 20+) + TypeScript |
| Arquitectura | MVC por capas (Model / View / Controller) sobre Express |
| UI | Vistas renderizadas en servidor con Bootstrap 5 (tokens de `docs/design/DESIGN.md`) |
| Base de datos | MySQL 8.0.17 (local: puerto `3307`) vía `mysql2` |
| Lenguaje | TypeScript en todo el código; identificadores en inglés |

## 2. Principios

- Tareas pequeñas, una a la vez (máx. ~2 h por tarea)
- TDD cuando aplique: primero el test que falla, luego el código
- Nombres claros (identificadores en inglés)
- Cambios incrementales y revisables
- Tipado estricto: evitar `any`, preferir tipos e interfaces explícitas
- Separación de responsabilidades: la lógica vive en modelos/servicios, no en las vistas ni en las rutas

## 3. Política de idioma

| Ámbito | Idioma |
|--------|--------|
| `docs/`, OpenSpec, ZenTao, commits, PRs, descripciones de tests | Español latino |
| Identificadores de código, rutas HTTP, nombres de tablas/columnas SQL | Inglés |

## 4. Estructura

Árbol objetivo del producto (se crea de forma incremental al implementar tareas):

```
schedder/   # carpeta del repo (puede diferir del nombre del clon)
├── src/
│   ├── config/          # carga de entorno y conexión MySQL
│   ├── models/          # capa Model: acceso a datos y reglas de dominio
│   ├── controllers/     # capa Controller: orquestación de peticiones
│   ├── services/        # lógica de negocio reutilizable (opcional por caso)
│   ├── routes/          # definición de rutas Express
│   ├── views/           # capa View: plantillas EJS + Bootstrap
│   ├── middlewares/     # validación, manejo de errores, etc.
│   ├── public/          # assets estáticos (CSS/JS/imagenes, Bootstrap)
│   └── app.ts           # ensamblado de la app Express
├── db/
│   ├── migrations/      # scripts SQL de esquema (orden por prefijo numérico)
│   └── seeds/           # datos de ejemplo (categorías, eventos demo)
├── tests/               # pruebas unitarias e integración
├── docs/                # fuentes de verdad (este directorio)
└── package.json
```

> El árbol es la meta; cada carpeta se materializa cuando una tarea la necesita. No crear estructura vacía por adelantado.

## 5. Estándares detallados (SSOT del producto)

| Documento | Rol |
|-----------|-----|
| [`backend-standards.md`](./backend-standards.md) | MVC, Express, acceso a MySQL, validación, testing y seguridad |
| [`frontend-standards.md`](./frontend-standards.md) | Vistas EJS, Bootstrap 5 y aplicación de los tokens de diseño |
| [`design/DESIGN.md`](./design/DESIGN.md) | SSOT visual: colores, tipografía, componentes (sistema "Lumina Desktop") |
| [`design/ui-layout-contract.md`](./design/ui-layout-contract.md) | SSOT estructural: shell, sidebar, grid del calendario |
| [`data-model.md`](./data-model.md) | Modelo de datos y dominio (eventos, categorías) |
| [`api-spec.yml`](./api-spec.yml) | Contrato HTTP (OpenAPI 3.0) |
| [`documentation-standards.md`](./documentation-standards.md) | Mantenimiento de documentación |
| [`development_guide.md`](./development_guide.md) | Setup local (MySQL 3307, variables de entorno, arranque) |
| [`zentao-integration.md`](./zentao-integration.md) | Integración con ZenTao y trazabilidad git |
| [`workflow-ciclo-end-to-end.md`](./workflow-ciclo-end-to-end.md) | Ciclo Spec-Driven + OpenSpec + ZenTao |

## 6. Skills

- Skills del kit en `ai-specs/skills` y exposición en `.cursor/skills` / `.claude/skills`.
- Cargar el `SKILL.md` correspondiente cuando la petición encaje con su descripción.
