# Backend Module Structure

This backend follows a NestJS-inspired modular architecture for better organization and maintainability.

## Directory Structure

```
src/
├── modules/                    # Feature modules
│   ├── auth/                  # Authentication module
│   │   ├── controllers/       # Auth controllers
│   │   ├── services/          # Auth business logic
│   │   ├── dtos/              # Data transfer objects
│   │   ├── auth.routes.js     # Auth routes
│   │   └── auth.module.js     # Module definition
│   ├── usuarios/              # Users module
│   ├── articulos/             # Articles module
│   ├── empenos/               # Pawns module
│   ├── prestamos/             # Loans module
│   ├── intereses/             # Interests module
│   ├── pagos/                 # Payments module
│   ├── reportes/              # Reports module
│   ├── admin/                 # Admin module
│   ├── dashboard/             # Dashboard module
│   ├── permissions/           # Permissions module
│   ├── roles/                 # Roles module
│   └── index.js               # Modules barrel export
├── common/                     # Shared resources
│   ├── middlewares/           # Shared middlewares
│   ├── guards/                # Authentication guards
│   ├── decorators/            # Custom decorators
│   ├── filters/               # Exception filters
│   ├── interceptors/          # Response interceptors
│   └── utils/                 # Utility functions
├── config/                     # Configuration files
├── docs/                       # API documentation
├── app.js                      # Application setup
└── server.js                   # Server entry point
```

## Module Structure

Each module follows this pattern:

```
module_name/
├── controllers/               # HTTP request handlers
│   └── module.controller.js
├── services/                  # Business logic
│   └── module.service.js
├── dtos/                      # Data validation schemas
│   ├── create-module.dto.js
│   └── update-module.dto.js
├── module.routes.js           # Route definitions
└── module.module.js           # Module configuration
```

## Common Directory

The `common/` directory contains shared resources used across multiple modules:

- **middlewares/**: Authentication, logging, validation
- **guards/**: Role-based access control
- **decorators/**: Custom parameter decorators
- **filters/**: Global exception handling
- **interceptors/**: Response transformation
- **utils/**: Helper functions and utilities

## Benefits

1. **Modularity**: Each feature is self-contained
2. **Scalability**: Easy to add new modules
3. **Maintainability**: Clear separation of concerns
4. **Testability**: Isolated units for testing
5. **Reusability**: Shared code in common/
