# Pagos Module Documentation

## Overview
Manages payment processing and tracking.

## Endpoints

### GET /api/pagos
List all payments.
- **Auth**: Required
- **Permission**: `ver_pagos`

### GET /api/pagos/:id
Get payment details.
- **Auth**: Required
- **Permission**: `ver_pagos`

### POST /api/pagos
Register new payment.
- **Auth**: Required
- **Permission**: `crear_pagos`
- **Body**: `id_prestamo_fk`, `monto_pago`, `metodo_pago`, `fecha_pago`

### DELETE /api/pagos/:id
Cancel/delete payment.
- **Auth**: Required
- **Permission**: `eliminar_pagos`

## Business Logic
- Process payment transactions
- Update loan balances
- Track payment methods (cash, transfer, card)
- Generate payment receipts
- Handle partial payments
