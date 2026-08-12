# calendar-view

## Purpose

Vista de calendario de Schedder: modos día, semana y mes (por defecto semana), crear/editar solo por modal (categoría opcional con chips), búsqueda por título, leyenda de categorías dinámica siempre visible y detalle al hover.

## Requirements

### Requirement: Vista principal de calendario
El sistema SHALL mostrar la agenda principal como una vista de calendario (no un listado plano ajeno al calendario), con modos de día, semana y mes, navegación de periodo coherente con el modo activo y acción para volver a hoy.

#### Scenario: Carga inicial
- **WHEN** el usuario abre la pantalla principal de la agenda sin parámetros de vista
- **THEN** ve el calendario en **modo semana** (periodo que contiene hoy), salvo que la URL indique otro modo

#### Scenario: Navegación de periodo en cualquier modo
- **WHEN** el usuario cambia al periodo anterior o siguiente, o elige Hoy, en modo día, semana o mes
- **THEN** el calendario muestra los eventos correspondientes a ese periodo según el modo activo

#### Scenario: Eventos visibles en los tres modos
- **WHEN** hay eventos en el periodo visible y el usuario mira modo día, semana o mes
- **THEN** esos eventos aparecen asociados al día que les corresponde en esa vista

### Requirement: Selector de modo día, semana y mes
El sistema SHALL permitir al usuario elegir entre tres modos de visualización del calendario: día, semana y mes. El selector SHALL estar en el área principal del calendario, **justo arriba del contenido del calendario (grid o listado), alineado a la derecha a la altura de la etiqueta/descripción de la leyenda de categorías** (no en la toolbar de periodo junto a navegación / “+ Evento”). El modo elegido SHALL reflejarse en la URL o estado de la sesión de navegación; el sistema SHALL NOT persistir el modo entre aperturas distintas de la aplicación (p. ej. no localStorage obligatorio).

#### Scenario: Ubicación del selector
- **WHEN** el usuario mira la pantalla del calendario en cualquier modo
- **THEN** ve el selector Día | Semana | Mes a la derecha, en la misma franja vertical que la descripción de categorías, inmediatamente encima del calendario

#### Scenario: Cambiar a semana
- **WHEN** el usuario elige el modo semana
- **THEN** ve la vista de semana del periodo que contiene el día activo

#### Scenario: Cambiar a día
- **WHEN** el usuario elige el modo día
- **THEN** ve la vista de un solo día correspondiente al día activo

#### Scenario: Cambiar a mes
- **WHEN** el usuario elige el modo mes
- **THEN** ve la rejilla mensual del mes que contiene el día activo

#### Scenario: Sin persistencia entre sesiones
- **WHEN** el usuario cierra la aplicación y la vuelve a abrir sin parámetros de vista
- **THEN** no se exige restaurar el último modo; basta el comportamiento por defecto de una nueva sesión (**semana** y fecha de hoy)

### Requirement: Día activo compartido al cambiar de modo
El sistema SHALL mantener la misma fecha de referencia (día activo) cuando el usuario cambia entre día, semana y mes.

#### Scenario: Conservar día al cambiar de modo
- **WHEN** el usuario está en un día activo concreto (p. ej. el 15) y cambia de modo entre día, semana y mes
- **THEN** el periodo mostrado en cada modo sigue centrado en ese mismo día de referencia

### Requirement: Vista de semana como listado agrupado
El sistema SHALL mostrar la vista de semana como los eventos del periodo semanal listados o agrupados por día. El sistema SHALL NOT presentar franjas horarias ni timeline en esta vista.

#### Scenario: Semana con eventos
- **WHEN** el usuario está en modo semana y hay eventos en esos días
- **THEN** ve los eventos agrupados o listados bajo el día que les corresponde

#### Scenario: Semana sin timeline
- **WHEN** el usuario está en modo semana
- **THEN** no ve una grilla de horas / franjas horarias como presentación principal

### Requirement: Vista de día como listado
El sistema SHALL mostrar la vista de día como un listado de los eventos de ese día. El sistema SHALL NOT presentar franjas horarias ni timeline en esta vista.

#### Scenario: Día con eventos
- **WHEN** el usuario está en modo día y hay eventos ese día
- **THEN** ve esos eventos en forma de listado

#### Scenario: Día sin timeline
- **WHEN** el usuario está en modo día
- **THEN** no ve una grilla de horas / franjas horarias como presentación principal

### Requirement: Modal create/edit en todos los modos
El sistema SHALL permitir crear y editar eventos mediante el mismo flujo modal desde las vistas de día y de semana, sin abandonar el calendario, igual que en mes.

#### Scenario: Crear desde semana o día
- **WHEN** el usuario elige crear un evento estando en modo semana o día
- **THEN** se abre el modal y, al guardar datos válidos, el evento se refleja en la vista activa

#### Scenario: Editar desde semana o día
- **WHEN** el usuario selecciona un evento en modo semana o día
- **THEN** puede editarlo en el modal y, al guardar, los cambios aparecen en la vista activa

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
El sistema SHALL permitir crear y editar eventos desde el modal sin exigir categoría. La UI de categoría MUST ser chips horizontales (no select) e incluir una opción “Sin categoría”.

#### Scenario: Guardar evento sin categoría desde el modal
- **WHEN** el usuario guarda un evento válido eligiendo el chip “Sin categoría”
- **THEN** el evento se persiste sin categoría y el modal se cierra

#### Scenario: Preselección sin categoría
- **WHEN** el usuario abre el modal de edición de un evento sin categoría
- **THEN** el chip “Sin categoría” aparece preseleccionado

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
