# calendar-view

## Purpose

Vista de calendario de Schedder: mostrar y navegar eventos en rejilla mensual, crear/editar solo por modal, leyenda de categorías siempre visible y detalle al hover.

## Requirements

### Requirement: Vista principal de calendario
El sistema SHALL mostrar la agenda principal como una vista de calendario (no un listado plano), con al menos la vista de mes, navegación de periodo y acción para volver a hoy.

#### Scenario: Carga inicial
- **WHEN** el usuario abre la pantalla principal de la agenda
- **THEN** ve un calendario con los eventos del periodo visible

#### Scenario: Navegación de periodo
- **WHEN** el usuario cambia al periodo anterior o siguiente, o elige Hoy
- **THEN** el calendario muestra los eventos correspondientes a ese periodo

### Requirement: Crear y editar por modal
El sistema SHALL permitir crear y editar eventos mediante un modal sin abandonar el calendario, con textos de interfaz en español latino.

#### Scenario: Abrir creación
- **WHEN** el usuario elige crear un evento
- **THEN** se abre un modal con el formulario en español

#### Scenario: Guardar desde modal
- **WHEN** el usuario guarda datos válidos en el modal de crear o editar
- **THEN** el evento se refleja en el calendario del periodo correspondiente y el modal se cierra

#### Scenario: Editar existente
- **WHEN** el usuario selecciona un evento del calendario
- **THEN** puede ver/editar sus datos en un modal y, al guardar, los cambios aparecen en el calendario

### Requirement: Prefill al clic en día vacío
El sistema SHALL, al hacer clic en un día vacío del calendario, abrir el modal de creación con la fecha de ese día prellenada.

#### Scenario: Día vacío
- **WHEN** el usuario hace clic en una celda de día sin eventos (o en el área vacía del día)
- **THEN** se abre el modal de crear con la fecha de ese día ya cargada

### Requirement: Confirmación obligatoria al eliminar
El sistema SHALL pedir confirmación siempre antes de eliminar un evento y solo eliminar si el usuario confirma.

#### Scenario: Cancelar eliminación
- **WHEN** el usuario inicia borrar y cancela la confirmación
- **THEN** el evento permanece en el calendario

#### Scenario: Confirmar eliminación
- **WHEN** el usuario confirma el borrado
- **THEN** el evento desaparece del calendario

### Requirement: Presentación visual de eventos
El sistema SHALL mostrar los eventos de forma distinguible por categoría (etiqueta/color: Trabajo, Social, Personal, Urgente) y por día completo cuando aplique, con UI en español latino.

#### Scenario: Categoría visible
- **WHEN** un evento tiene categoría
- **THEN** el calendario lo muestra con el color/etiqueta correspondiente en español

#### Scenario: Día completo
- **WHEN** un evento está marcado como día completo
- **THEN** se distingue visualmente de los eventos con horario

### Requirement: Create/edit solo por modal
El sistema SHALL exponer la creación y edición de eventos únicamente mediante el modal del calendario. El sistema SHALL NOT ofrecer páginas HTML separadas de create/edit ni enlaces de navegación hacia ellas.

#### Scenario: Sin ruta de create fuera del modal
- **WHEN** el usuario navega la UI del calendario
- **THEN** no existe un enlace de navegación a “Nuevo evento” fuera del flujo modal (botón “+ Evento” / clic en día / chip)

#### Scenario: Sin páginas HTML de formulario
- **WHEN** se consulta la aplicación
- **THEN** create y edit no se realizan por páginas `/events/new` o `/events/:id/edit`

### Requirement: Leyenda de categorías siempre visible
El sistema SHALL mostrar en todo momento la leyenda de categorías (nombre en español y color: Trabajo, Social, Personal, Urgente), en cualquier resolución de pantalla. El sistema SHALL NOT ocultar esa leyenda al compactar el layout (p. ej. cuando el sidebar colapsa).

#### Scenario: Desktop ancho
- **WHEN** el viewport es Desktop (sidebar completo)
- **THEN** el usuario ve nombre y color de cada categoría

#### Scenario: Compact o estrecho
- **WHEN** el viewport es Compact Desktop o inferior y el sidebar se oculta o colapsa
- **THEN** la leyenda de categorías (nombre + color) sigue visible sin requerir abrir el sidebar

### Requirement: Hover de detalle en el chip del evento
El sistema SHALL, al pasar el cursor (o enfocar por teclado) sobre un evento en el calendario, mostrar la descripción del evento, la hora inicial y la hora final. Si no hay descripción, SHALL indicarlo de forma clara. Si el evento es de día completo, SHALL indicarlo en lugar de un par de horas puntuales engañosas.

#### Scenario: Hover con descripción y horario
- **WHEN** el usuario hace hover sobre un event chip con descripción y horario
- **THEN** ve la descripción, la hora de inicio y la hora de fin

#### Scenario: Hover sin descripción
- **WHEN** el usuario hace hover sobre un event chip sin descripción
- **THEN** ve un indicador de que no hay descripción, junto con la hora inicial y final (o “Todo el día”)

#### Scenario: Clic sigue abriendo edición
- **WHEN** el usuario hace clic en el chip tras o durante el hover
- **THEN** se abre el modal de edición como hasta ahora
