## ADDED Requirements

### Requirement: Selección de categoría por chips horizontales
El sistema SHALL, en el modal de crear/editar evento, presentar la elección de categoría como chips/píldoras horizontales (con ajuste de línea si no caben), cada una mostrando el color y el nombre de la categoría. El sistema SHALL NOT usar un control desplegable (select) para esa elección. La selección SHALL ser de una sola categoría.

#### Scenario: Sin desplegable
- **WHEN** el usuario abre el modal de crear o editar evento
- **THEN** ve chips horizontales de categoría (color + nombre) y no un select

#### Scenario: Selección única
- **WHEN** el usuario elige un chip de categoría
- **THEN** ese chip queda seleccionado y los demás no

#### Scenario: Guardar con categoría elegida por chip
- **WHEN** el usuario elige un chip de categoría y guarda un evento válido
- **THEN** el evento se persiste con esa categoría y el calendario lo refleja con su color

#### Scenario: Preselección al editar
- **WHEN** el usuario abre el modal de edición de un evento con categoría
- **THEN** el chip correspondiente a esa categoría aparece preseleccionado

#### Scenario: Categorías dinámicas
- **WHEN** existen categorías creadas o editadas por el usuario
- **THEN** los chips del modal muestran esas categorías con su color y nombre actuales

## MODIFIED Requirements

### Requirement: Categoría opcional en el modal de evento
El sistema SHALL permitir crear y editar eventos desde el modal sin exigir categoría. La UI de categoría MUST ser chips horizontales (no select) e incluir una opción “Sin categoría”.

#### Scenario: Guardar evento sin categoría desde el modal
- **WHEN** el usuario guarda un evento válido eligiendo el chip “Sin categoría”
- **THEN** el evento se persiste sin categoría y el modal se cierra

#### Scenario: Preselección sin categoría
- **WHEN** el usuario abre el modal de edición de un evento sin categoría
- **THEN** el chip “Sin categoría” aparece preseleccionado
