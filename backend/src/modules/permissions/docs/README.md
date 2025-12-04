# Permissions Module Documentation

## Overview
Manages system permissions.

## Endpoints

### GET /api/permissions
List all permissions.
- **Auth**: Required
- **Permission**: `ver_permisos`

### GET /api/permissions/:id
Get permission details.
- **Auth**: Required
- **Permission**: `ver_permisos`

### POST /api/permissions
Create new permission.
- **Auth**: Required
- **Permission**: `crear_permisos`

### PUT /api/permissions/:id
Update permission.
- **Auth**: Required
- **Permission**: `editar_permisos`

### DELETE /api/permissions/:id
Delete permission.
- **Auth**: Required
- **Permission**: `eliminar_permisos`

## Business Logic
- Define granular permissions
- Assign permissions to roles
- Check user permissions
- Permission inheritance
