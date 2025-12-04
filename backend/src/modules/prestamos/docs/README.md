# Préstamos Module Documentation

## Overview
Manages loan operations and tracking for the pawn shop.

## Endpoints

### GET /api/prestamos
List all loans.
- **Auth**: Required
- **Permission**: `ver_prestamos`

### GET /api/prestamos/:id
Get loan details.
- **Auth**: Required
- **Permission**: `ver_prestamos`

### POST /api/prestamos
Create new loan.
- **Auth**: Required
- **Permission**: `crear_prestamos`
- **Body**: `id_empeno_fk`, `monto_prestamo`, `tasa_interes`, `plazo_dias`

### PUT /api/prestamos/:id
Update loan.
- **Auth**: Required
- **Permission**: `editar_prestamos`

### DELETE /api/prestamos/:id
Delete loan.
- **Auth**: Required
- **Permission**: `eliminar_prestamos`

## Business Logic
- Calculate interest based on amount and rate
- Set payment schedules
- Track loan status (pending, paid, overdue)
- Generate payment reminders
