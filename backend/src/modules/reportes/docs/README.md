# Reportes Module Documentation

## Overview
Generates business reports and analytics.

## Endpoints

### GET /api/reportes/ventas
Sales reports.
- **Auth**: Required
- **Permission**: `ver_reportes`
- **Query**: `fecha_inicio`, `fecha_fin`

### GET /api/reportes/prestamos
Loans reports.
- **Auth**: Required
- **Permission**: `ver_reportes`

### GET /api/reportes/intereses
Interest reports.
- **Auth**: Required
- **Permission**: `ver_reportes`

### GET /api/reportes/general
General business reports.
- **Auth**: Required
- **Permission**: `ver_reportes`

## Business Logic
- Generate PDF/Excel reports
- Calculate KPIs and metrics
- Aggregate data by date ranges
- Financial summaries
- Customer analytics
