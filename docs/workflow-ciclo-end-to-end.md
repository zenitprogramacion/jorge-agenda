# Ciclo de trabajo end-to-end — Spec-Driven + OpenSpec + ZenTao

Issue tracker: **ZenTao** — flujo **task in the box** (~80% tasks, ~20% stories)  
MCP: **@tytt/zentao-mcp** + REST API para tasks

Plantilla del kit. Cada producto completa `docs/base-standards.md` y el resto de SSOT al hacer `init`.

---

## ¿Qué es `enrich-us`?

**`enrich-us`** es un **skill** (workflow reutilizable) que se ejecuta **antes** de `/opsx:propose`.

| | |
|--|--|
| **Entrada** | Id obligatorio: task (`2` / `task-2`) o story (`story-12`) |
| **Qué hace** | Lee la task, cruza con `docs/` en silencio, y escribe en ZenTao **solo planeación**: alcance, criterios de aceptación, fuera de alcance |
| **Salida en ZenTao** | `Definición original` + `Enriquecimiento` (español, sin rutas ni stack) |
| **Salida en chat** | `Notas para propose` (español latino) |
| **Siguiente paso** | `/opsx:propose task-<id>-<nombre-change>` |

**No escribe código ni specs técnicas.** Enriquece el acuerdo de valor en ZenTao; el plan técnico lo crea `/opsx:propose`.

**Tasks (80%):** REST API — solo `GET /tasks/{id}`. Sin listar sprints ni buscar por nombre. Si no existe → detener con mensaje claro.  
**Stories (20%):** MCP `@tytt` (`zentao_get_story` por id).

---

## Diagrama — Ciclo end-to-end (paso a paso)

Copia el bloque siguiente en [Mermaid Live Editor](https://mermaid.live) para verlo, exportar PNG/SVG/PDF.

```mermaid
graph TD
    %% DISCORD PM
    subgraph PM [Fase PM: Discord + ZenTao]
        A((Inicio)) --> B["enrich-us <task-id>"]
        B --> C{"¿Resultado claro<br>en ZenTao?"}
        C -- "No (Iterar)" --> B
        C -- "Sí" --> D((Listo para Dev))
    end

    %% DEV CURSOR
    subgraph DEV [Fase DEV: Cursor + OpenSpec]
        D --> E["init-task <task-id>"]
        E --> F["/opsx:explore<br/>(opcional)"]
        F --> G["/opsx:propose task-<id>-<name>"]
        
        G --> H{"¿Plan técnico<br/>indicado?"}
        H -- "No (Iterar)" --> G
        H -- "Sí" --> I["/opsx:apply task-<id>-<name>"]

        I --> J{"¿Problemas, stoppers,<br/>o nuevas tareas?"}
        
        %% EL NUEVO BUCLE DE FIX
        J -- "Sí (Falta resolución)" --> K["/opsx:fix &quot;Motivo del pivot&quot;"]
        K -- "Retoma sin empezar de cero" --> I
        
        J -- "No (Todo al 100%)" --> L["/opsx:sync"]
        L --> M["/opsx:archive task-<id>-<name>"]
        M --> N((Fin))
    end

    %% Estilos (Colores por nodo)
    style A fill:#333,stroke:#fff,color:#fff
    style B fill:#8a2be2,stroke:#333,color:#fff
    style C fill:#4b0082,stroke:#333,color:#fff
    style D fill:#333,stroke:#fff,color:#fff
    
    style E fill:#008080,stroke:#333,color:#fff
    style F fill:#20b2aa,stroke:#333,color:#fff
    style G fill:#0055ff,stroke:#333,color:#fff
    style H fill:#003399,stroke:#333,color:#fff
    style I fill:#00aaff,stroke:#333,color:#fff
    
    style J fill:#b8860b,stroke:#333,color:#fff
    style K fill:#ff4500,stroke:#333,color:#fff
    
    style L fill:#2e8b57,stroke:#333,color:#fff
    style M fill:#006400,stroke:#333,color:#fff
    style N fill:#333,stroke:#fff,color:#fff

    %% Estilos (Colores para las flechas de Si/No)
    linkStyle 2 stroke:#ff4500,color:#ff4500,stroke-width:2px;
    linkStyle 3 stroke:#2e8b57,color:#2e8b57,stroke-width:2px;
    linkStyle 8 stroke:#ff4500,color:#ff4500,stroke-width:2px;
    linkStyle 9 stroke:#2e8b57,color:#2e8b57,stroke-width:2px;
    linkStyle 11 stroke:#ff4500,color:#ff4500,stroke-width:2px;
    linkStyle 13 stroke:#2e8b57,color:#2e8b57,stroke-width:2px;
```

---

## Comandos rápidos

| Fase | Comando |
|------|---------|
| Enriquecer (Remoto PM) | `enrich-us <task-id>` (Desde Discord) |
| Cargar contexto (Local Dev) | `init-task <task-id>` |
| Planificar | `/opsx:propose task-<id>-<name>` |
| Implementar | `/opsx:apply task-<id>-<name>` |
| Corregir Plan | `/opsx:fix "Razón del pivot"` (En caliente) |
| Commit / PR | `commit task-<id>` (skill) |
| Cerrar | `/opsx:archive task-<id>-<name>` |

---

## Exportar imagen

1. Abre https://mermaid.live  
2. Pega el bloque `mermaid` de arriba  
3. **Actions → Export PNG / SVG / PDF**
