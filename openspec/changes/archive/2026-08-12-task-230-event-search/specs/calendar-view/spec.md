## ADDED Requirements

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
