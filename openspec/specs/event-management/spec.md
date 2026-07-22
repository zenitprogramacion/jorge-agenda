# event-management

## Purpose

Gestionar el ciclo de vida de eventos y categorías de Schedder: persistencia en MySQL, listado por rango en zona local de la app, y CRUD vía API.

## Requirements

### Requirement: Persistencia de categorías y eventos
El sistema SHALL persistir categorías y eventos en MySQL según el modelo de dominio del producto (`categories`, `events`), incluyendo seed de las cuatro categorías base (work, social, personal, urgent).

#### Scenario: Categorías base disponibles
- **WHEN** se aplican migraciones y seed
- **THEN** existen exactamente las categorías base con slugs `work`, `social`, `personal` y `urgent`

#### Scenario: Evento vinculado a categoría
- **WHEN** se crea un evento con un `categoryId` válido
- **THEN** el evento queda persistido y asociado a esa categoría

### Requirement: Listar eventos por rango
El sistema SHALL permitir listar eventos cuyo intervalo se solape con un rango `from`/`to` en la zona horaria local de la aplicación, con filtro opcional por categoría.

#### Scenario: Listado por rango
- **WHEN** el cliente solicita eventos con `from` y `to` válidos
- **THEN** el sistema responde 200 con los eventos del rango

#### Scenario: Rango inválido
- **WHEN** faltan `from` o `to`, o el formato es inválido
- **THEN** el sistema responde 400 con mensaje de error

### Requirement: Crear evento
El sistema SHALL permitir crear un evento con título, inicio, fin, categoría y campos opcionales (descripción, ubicación, día completo), validando que `endAt` no sea anterior a `startAt`. Las fechas/horas SHALL persistirse en la misma zona horaria local usada en la UI (sin conversión a UTC en BD).

#### Scenario: Creación exitosa
- **WHEN** se envían datos válidos de evento
- **THEN** el sistema responde 201 con el evento creado y los valores de inicio/fin coinciden con los enviados en zona local

#### Scenario: Persistencia en zona local
- **WHEN** el usuario guarda un evento con una fecha/hora local concreta
- **THEN** esa misma fecha/hora wall-clock queda almacenada en `start_at`/`end_at` sin convertir a UTC

#### Scenario: Validación de fechas
- **WHEN** `endAt` es anterior a `startAt`
- **THEN** el sistema no persiste el evento y responde 400

#### Scenario: Categoría inexistente
- **WHEN** `categoryId` no existe
- **THEN** el sistema responde 400 o 404 según el contrato de error acordado y no crea el evento

### Requirement: Consultar, actualizar y eliminar evento
El sistema SHALL permitir obtener, actualizar y eliminar un evento por id.

#### Scenario: Obtener existente
- **WHEN** se solicita un evento por id existente
- **THEN** el sistema responde 200 con sus datos

#### Scenario: Obtener inexistente
- **WHEN** se solicita un id que no existe
- **THEN** el sistema responde 404

#### Scenario: Actualización exitosa
- **WHEN** se actualiza un evento existente con datos válidos
- **THEN** el sistema responde 200 con el evento actualizado

#### Scenario: Eliminación exitosa
- **WHEN** se elimina un evento existente
- **THEN** el sistema responde 204 y el evento ya no es recuperable

### Requirement: Listar categorías
El sistema SHALL exponer el listado de categorías para usarlas en formularios y filtros.

#### Scenario: Listado de categorías
- **WHEN** el cliente solicita categorías
- **THEN** el sistema responde 200 con id, name, slug y color
