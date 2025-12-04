# Empeños Module Documentation

## Overview
Manages pawn transactions and related operations in the pawn shop system.

## Endpoints

### GET /api/empenos
List all pawns with filtering and pagination.
- **Auth**: Required
- **Permission**: `ver_empenos`
- **Query params**: `estado`, `id_usuario_fk`, `page`, `limit`

### GET /api/empenos/:id
Get pawn details by ID.
- **Auth**: Required
- **Permission**: `ver_empenos`

### POST /api/empenos
Create new pawn transaction.
- **Auth**: Required
- **Permission**: `crear_empenos`
- **Body**: `id_usuario_fk`, `articulos[]`, `fecha_vencimiento`

### PUT /api/empenos/:id
Update existing pawn.
- **Auth**: Required
- **Permission**: `editar_empenos`

### DELETE /api/empenos/:id
Delete pawn transaction.
- **Auth**: Required
- **Permission**: `eliminar_empenos`

## Business Logic
- Calculate total value from articles
- Set expiration dates
- Manage pawn status (active, completed, expired, cancelled)
- Track article ownership
