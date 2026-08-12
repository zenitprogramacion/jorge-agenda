## ADDED Requirements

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

## MODIFIED Requirements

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
