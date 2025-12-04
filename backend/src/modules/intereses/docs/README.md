# Intereses Module Documentation

## Overview
Manages interest calculations and tracking for loans.

## Endpoints

### GET /api/intereses
List all interests.
- **Auth**: Required
- **Permission**: `ver_intereses`

### POST /api/intereses/generate
Generate interests for all active loans.
- **Auth**: Required
- **Permission**: `generar_intereses`

### GET /api/intereses/:id
Get interest details.
- **Auth**: Required
- **Permission**: `ver_intereses`

### PUT /api/intereses/:id
Update interest record.
- **Auth**: Required
- **Permission**: `editar_intereses`

## Business Logic
- Automatic interest generation based on loan terms
- Calculate compound or simple interest
- Track interest payment status
- Monthly/daily interest accrual
