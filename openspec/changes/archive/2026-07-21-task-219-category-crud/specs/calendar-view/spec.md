## ADDED Requirements

### Requirement: Eventos sin categoría en el calendario
El sistema SHALL mostrar en el calendario los eventos que no tienen categoría, con un estilo neutro (sin color de categoría de la paleta) y permitiendo abrir el modal de edición para asignarles una categoría después.

#### Scenario: Chip sin categoría
- **WHEN** un evento del periodo visible no tiene categoría
- **THEN** aparece en el calendario con presentación neutra (sin color de categoría) y es seleccionable

#### Scenario: Asignar categoría desde el modal
- **WHEN** el usuario abre el modal de edición de un evento sin categoría, elige una categoría existente y guarda
- **THEN** el evento se actualiza y el calendario refleja el color/etiqueta de esa categoría

### Requirement: Categoría opcional en el modal de evento
El sistema SHALL permitir crear y editar eventos desde el modal sin exigir categoría. El selector de categoría MUST incluir una opción para dejar el evento sin categoría.

#### Scenario: Guardar evento sin categoría desde el modal
- **WHEN** el usuario guarda un evento válido dejando la categoría vacía / “Sin categoría”
- **THEN** el evento se persiste sin categoría y el modal se cierra

## MODIFIED Requirements

### Requirement: Presentación visual de eventos
El sistema SHALL mostrar los eventos de forma distinguible por categoría cuando tienen una (etiqueta/color según la categoría vigente), y de forma neutra cuando no tienen categoría. Los eventos de día completo SHALL distinguirse visualmente de los que tienen horario. La UI SHALL estar en español latino.

#### Scenario: Categoría visible
- **WHEN** un evento tiene categoría
- **THEN** el calendario lo muestra con el color/etiqueta correspondiente

#### Scenario: Sin categoría
- **WHEN** un evento no tiene categoría
- **THEN** el calendario lo muestra de forma neutra, sin color de categoría

#### Scenario: Día completo
- **WHEN** un evento está marcado como día completo
- **THEN** se distingue visualmente de los eventos con horario

### Requirement: Leyenda de categorías siempre visible
El sistema SHALL mostrar en todo momento la leyenda de categorías (nombre y color de las categorías existentes), en cualquier resolución de pantalla. El sistema SHALL NOT ocultar esa leyenda al compactar el layout (p. ej. cuando el sidebar colapsa). La leyenda SHALL reflejar las categorías actuales (incluidas las creadas o editadas por el usuario).

#### Scenario: Desktop ancho
- **WHEN** el viewport es Desktop (sidebar completo)
- **THEN** el usuario ve nombre y color de cada categoría existente

#### Scenario: Compact o estrecho
- **WHEN** el viewport es Compact Desktop o inferior y el sidebar se oculta o colapsa
- **THEN** la leyenda de categorías (nombre + color) sigue visible sin requerir abrir el sidebar

#### Scenario: Tras crear o editar categoría
- **WHEN** el usuario crea o edita una categoría y vuelve al calendario (o refresca la vista)
- **THEN** la leyenda muestra el nombre y color actualizados
