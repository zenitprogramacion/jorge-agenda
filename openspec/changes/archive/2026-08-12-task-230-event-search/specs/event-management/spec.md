## ADDED Requirements

### Requirement: Buscar eventos por título
El sistema SHALL permitir buscar eventos cuyo título contenga el texto indicado, sin exigir un rango de fechas. La coincidencia SHALL evaluarse solo sobre el título (no descripción ni lugar), de forma case-insensitive, y SHALL abarcar todos los eventos persistidos. El sistema SHALL aceptar la búsqueda desde el primer carácter significativo (tras trim). El sistema SHALL NOT exigir un mínimo de dos o más caracteres.

#### Scenario: Coincidencia por título en cualquier fecha
- **WHEN** el cliente solicita eventos con un parámetro de búsqueda de título no vacío y existen eventos cuyo título contiene ese texto (en cualquier fecha)
- **THEN** el sistema responde 200 con esos eventos (hasta el límite documentado), sin filtrar por la vista temporal del calendario

#### Scenario: No busca en descripción ni lugar
- **WHEN** el texto de búsqueda solo aparece en la descripción o el lugar de un evento (y no en el título)
- **THEN** ese evento no se incluye en los resultados

#### Scenario: Sin coincidencias
- **WHEN** el texto de búsqueda no coincide con ningún título
- **THEN** el sistema responde 200 con una lista vacía

#### Scenario: Primer carácter
- **WHEN** el cliente envía un único carácter que forma parte de un título existente
- **THEN** el sistema incluye ese evento en los resultados (si hay coincidencia)

#### Scenario: Búsqueda y rango a la vez
- **WHEN** el cliente envía un texto de búsqueda no vacío junto con `from`/`to`
- **THEN** el sistema aplica la búsqueda por título e ignora el rango para ese request
