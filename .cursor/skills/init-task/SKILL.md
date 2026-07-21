---
name: init-task
description: Obtiene el contexto (la definición de negocio y criterios de aceptación) de una tarea de ZenTao y lo carga en el chat local para preparar el propose técnico, sin modificar ZenTao.
author: LIDR.co
version: 1.0.0
---
# init-task Skill (Sincronización de contexto)

Usa **este skill** en tu chat local antes de ejecutar `/opsx:propose`. 
Este comando es de solo-lectura: extrae la descripción enriquecida por el Product Manager (vía Discord o la web) y la inyecta en el contexto de tu LLM para que `propose` tenga las reglas de negocio necesarias.

## Prerequisites

- ZenTao REST API v1 (tasks). See `docs/zentao-integration.md`.
- El ticket debe haber sido previamente enriquecido por el PM mediante `enrich-us` (vía Bot de Discord).

## Arguments

`$ARGUMENTS` — **id obligatorio**:
- Task: id numérico o `task-<id>` (ej. `6`, `task-6`)

**No** resolver por nombre ni keywords. Si falta el id, pedir solo el id y detener.

## Step 1 — Parse arguments

Extrae el número de ID de la tarea.

## Step 2 — Fetch from ZenTao

**Tasks:** REST API — `POST .../tokens`, luego **solo** `GET .../tasks/{id}` vía el script:

```bash
node scripts/zentao-fetch-task.mjs <taskId>
```

**Si falla o no existe:** detener y mostrar el mensaje de error del script.

## Step 3 — Imprimir Contexto en Chat

Una vez que tengas el texto del ticket descargado por el script, aplica la siguiente lógica de extracción y limpieza antes de mostrarlo en el chat:
1. **Comprobar marcadores**: Busca los marcadores `[ENRICH-US-START]` y `[ENRICH-US-END]` en el texto de la descripción.
2. **Caso A (Con enriquecimiento)**: Si ambos marcadores existen:
   - Extrae **únicamente** el contenido que se encuentra entre `[ENRICH-US-START]` y `[ENRICH-US-END]`.
   - Ignora por completo cualquier texto o definición original que esté fuera de esos marcadores.
   - Remueve los propios textos de los marcadores (`[ENRICH-US-START]` y `[ENRICH-US-END]`) para no mostrarlos.
3. **Caso B (Sin enriquecimiento - Fallback)**: Si no existen los marcadores:
   - Toma la descripción completa de la tarea como el contexto.
4. **Formateo literal**: Limpia las etiquetas HTML (como `<p>`, `<div>`, `<h3>`, etc.) convirtiéndolas a Markdown legible, pero **manteniendo las palabras de negocio de forma 100% literal**. Queda estrictamente prohibido resumir, parafrasear o reinterpretar el texto.

**Nunca modifiques ni escribas nada de vuelta en ZenTao.** Este paso es 100% de lectura.

## Step 4 — Siguiente paso

Inmediatamente después de imprimir el contexto en el chat, sugiere al desarrollador que ejecute el siguiente comando para generar el plan técnico:

```text
/opsx:propose task-<id>-<short-name>
```

Indícale que `propose` utilizará el contexto de negocio que acabas de cargar para generar `proposal.md`, `design.md` y `tasks.md`.
