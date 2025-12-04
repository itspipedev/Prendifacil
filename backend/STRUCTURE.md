# Backend Structure

```
backend/src/
├── modules/                    # Feature modules (NestJS-style)
│   ├── auth/
│   │   ├── controllers/
│   │   │   └── auth.controller.js
│   │   ├── services/          # (to be populated)
│   │   ├── dtos/              # (to be populated)
│   │   ├── auth.routes.js
│   │   └── auth.module.js
│   ├── usuarios/
│   ├── articulos/
│   ├── empenos/
│   ├── prestamos/
│   ├── intereses/
│   ├── pagos/
│   ├── reportes/
│   ├── admin/
│   ├── dashboard/
│   ├── permissions/
│   ├── roles/
│   ├── index.js               # Barrel export
│   └── README.md              # Architecture documentation
├── common/                     # Shared resources
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── errorHandler.js
│   │   └── upload.middleware.js
│   ├── utils/
│   │   └── jwt.js
│   ├── guards/                # (to be created)
│   ├── decorators/            # (to be created)
│   ├── filters/               # (to be created)
│   └── interceptors/          # (to be created)
├── config/                     # Configuration
│   └── database.js
├── docs/                       # API documentation
│   └── swagger.js
├── app.js                      # Express app setup
└── server.js                   # Server entry point
```

## Clean Structure ✅

Removed old directories:
- ❌ `src/controllers/` (moved to modules)
- ❌ `src/routes/` (moved to modules)
- ❌ `src/middlewares/` (moved to common)
- ❌ `src/utils/` (moved to common)

## Current Status

✅ Modular structure created
✅ 12 modules organized
✅ Controllers moved to modules
✅ Routes moved to modules
✅ Middlewares moved to common
✅ Utils moved to common
✅ Old directories removed
✅ app.js updated with new imports

## Next Steps

- Populate `services/` with business logic
- Create DTOs for validation
- Add guards, decorators, filters, interceptors
- Test server startup
