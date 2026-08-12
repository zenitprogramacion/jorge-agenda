# calendar-view

## Purpose

Vista de calendario de Schedder: mostrar y navegar eventos en rejilla mensual, crear/editar solo por modal (categoría opcional), búsqueda por título, leyenda de categorías dinámica siempre visible y detalle al hover.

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

### Requirement: Create/edit solo por modal
El sistema SHALL exponer la creación y edición de eventos únicamente mediante el modal del calendario. El sistema SHALL NOT ofrecer páginas HTML separadas de create/edit ni enlaces de navegación hacia ellas.

#### Scenario: Sin ruta de create fuera del modal
- **WHEN** el usuario navega la UI del calendario
- **THEN** no existe un enlace de navegación a “Nuevo evento” fuera del flujo modal (botón “+ Evento” / clic en día / chip)

#### Scenario: Sin páginas HTML de formulario
- **WHEN** se consulta la aplicación
- **THEN** create y edit no se realizan por páginas `/events/new` o `/events/:id/edit`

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

### Requirement: Buscador de eventos en el calendario
El sistema SHALL mostrar en la agenda un campo de búsqueda de eventos por título. Mientras el usuario escribe (desde el primer carácter), el sistema SHALL mostrar una lista de resultados con al menos el título y la fecha/hora (o indicador de día completo) para distinguirlos. Si no hay coincidencias, SHALL mostrar un estado vacío claro. Al limpiar el texto, SHALL ocultar los resultados y dejar el calendario en uso normal.

#### Scenario: Resultados al escribir
- **WHEN** el usuario escribe texto que coincide con el título de uno o más eventos (en cualquier fecha)
- **THEN** ve una lista de resultados con título y fecha/hora (o “Todo el día”)

#### Scenario: Sin coincidencias en UI
- **WHEN** el usuario escribe un texto sin coincidencias de título
- **THEN** ve un mensaje o estado vacío claro indicando que no hay resultados

#### Scenario: Limpiar búsqueda
- **WHEN** el usuario borra el texto del buscador
- **THEN** desaparecen los resultados y el calendario sigue usable como antes

### Requirement: Abrir detalle desde un resultado de búsqueda
El sistema SHALL, al seleccionar un resultado del buscador, abrir el detalle del evento (modal de evento existente) sin abandonar el contexto de la agenda.

#### Scenario: Selección abre detalle
- **WHEN** el usuario elige un resultado de la lista de búsqueda
- **THEN** se abre el modal/detalle de ese evento
