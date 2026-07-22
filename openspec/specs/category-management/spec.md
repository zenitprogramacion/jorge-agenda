# category-management

## Purpose

Administrar categorías de Schedder: sección dedicada, CRUD vía API/UI, color desde paleta fija y borrado condicionado por eventos futuros vs pasados.

## Requirements

### Requirement: Sección de gestión de categorías
El sistema SHALL exponer una sección/página dedicada a administrar categorías (aparte del calendario), con textos de interfaz en español latino, desde la cual el usuario pueda listar, crear, editar y eliminar categorías.

#### Scenario: Abrir sección de categorías
- **WHEN** el usuario navega a la sección de categorías
- **THEN** ve el listado de todas las categorías con su nombre y color

#### Scenario: Acceso desde la navegación
- **WHEN** el usuario está en la aplicación
- **THEN** existe un enlace de navegación hacia la sección de categorías

### Requirement: Crear y editar categoría con paleta
El sistema SHALL permitir crear y editar una categoría con nombre único y color elegido exclusivamente de una paleta fija. El sistema SHALL NOT aceptar un color fuera de esa paleta.

#### Scenario: Crear con color de paleta
- **WHEN** el usuario crea una categoría con nombre válido y un color de la paleta
- **THEN** el sistema persiste la categoría y responde con éxito (API 201 o equivalente en UI)

#### Scenario: Editar nombre o color
- **WHEN** el usuario cambia el nombre y/o el color (de la paleta) de una categoría existente y guarda
- **THEN** los cambios quedan persistidos y son visibles en listado, leyenda del calendario y selectores de evento

#### Scenario: Color fuera de paleta
- **WHEN** se intenta crear o actualizar una categoría con un color que no está en la paleta
- **THEN** el sistema rechaza la operación con error de validación y no persiste el cambio

#### Scenario: Nombre duplicado o inválido
- **WHEN** faltan datos obligatorios o el nombre ya existe
- **THEN** el sistema no guarda y muestra un mensaje claro en español

### Requirement: Eliminar categoría según eventos futuros o pasados
El sistema SHALL permitir eliminar una categoría solo cuando no existan eventos futuros asociados. Si solo hay eventos pasados (o ninguno), SHALL eliminar la categoría y dejar esos eventos sin categoría (sin borrar los eventos). Si hay al menos un evento futuro, SHALL bloquear el borrado. El sistema SHALL pedir confirmación en la UI antes de eliminar.

#### Scenario: Bloqueo por eventos futuros
- **WHEN** el usuario intenta eliminar una categoría que tiene al menos un evento futuro
- **THEN** el sistema no elimina la categoría ni modifica los eventos y comunica el motivo en español

#### Scenario: Borrado con solo eventos pasados
- **WHEN** el usuario confirma eliminar una categoría que solo tiene eventos pasados
- **THEN** la categoría desaparece del listado, esos eventos siguen existiendo sin categoría, y la categoría ya no está disponible para nuevos eventos

#### Scenario: Borrado sin eventos
- **WHEN** el usuario confirma eliminar una categoría sin eventos asociados
- **THEN** la categoría se elimina correctamente

#### Scenario: Cancelar confirmación
- **WHEN** el usuario inicia el borrado y cancela la confirmación
- **THEN** la categoría y sus eventos permanecen sin cambios

### Requirement: API de CRUD de categorías
El sistema SHALL exponer operaciones de listado, creación, actualización y eliminación de categorías por API JSON, alineadas al contrato HTTP del proyecto.

#### Scenario: Listar
- **WHEN** el cliente solicita `GET` de categorías
- **THEN** responde 200 con id, name, slug y color de cada categoría

#### Scenario: Crear vía API
- **WHEN** se envía un cuerpo válido de categoría
- **THEN** responde 201 con la categoría creada

#### Scenario: Actualizar vía API
- **WHEN** se actualiza una categoría existente con datos válidos
- **THEN** responde 200 con la categoría actualizada

#### Scenario: Eliminar vía API con futuros
- **WHEN** se solicita eliminar una categoría con eventos futuros
- **THEN** responde con error de conflicto/validación y la categoría permanece

#### Scenario: Categoría inexistente
- **WHEN** se actualiza o elimina un id inexistente
- **THEN** responde 404
