# Dashboard Module Documentation

## Overview
Dashboard data aggregation and analytics.

## Endpoints

### GET /api/admin/dashboard/stats
Dashboard statistics.
- **Auth**: Required
- **Permissions**: Any authenticated user

## Response Data
```json
{
  "totalArticulos": 0,
  "totalUsuarios": 0,
  "totalEmpenos": 0,
  "totalPrestamos": 0,
  "totalIntereses": 0,
  "totalPagos": 0,
  "empenosActivos": 0,
  "empenosVencidos": 0,
  "prestamosActivos": 0,
  "prestamosPagados": 0,
  "montoTotalPrestamos": 0,
  "montoTotalPagos": 0
}
```

## Business Logic
- Real-time statistics
- KPI calculations
- Recent activity tracking
- Revenue analytics
