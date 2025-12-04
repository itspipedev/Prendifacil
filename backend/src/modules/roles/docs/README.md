# Roles Module Documentation

## Overview
Manages user roles and role-permission assignments.

## Endpoints

### GET /api/roles
List all roles.
- **Auth**: Required
- **Permission**: `ver_roles`

### GET /api/roles/:id
Get role details with permissions.
- **Auth**: Required
- **Permission**: `ver_roles`

### POST /api/roles
Create new role.
- **Auth**: Required
- **Permission**: `crear_roles`

### PUT /api/roles/:id
Update role.
- **Auth**: Required
- **Permission**: `editar_roles`

### DELETE /api/roles/:id
Delete role.
- **Auth**: Required
- **Permission**: `eliminar_roles`

## Business Logic
- Role-based access control (RBAC)
- Assign multiple permissions to roles
- Assign roles to users
- Role hierarchy
