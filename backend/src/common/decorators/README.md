# Permission Decorators

Middleware decorators for permission-based access control.

## Available Decorators

### checkPermission(permissionName)
Checks if user has a specific permission.

```javascript
import { checkPermission } from '../../../common/decorators/index.js';

router.get('/articles', checkPermission('ver_articulos'), controller);
```

### requireAllPermissions(...permissions)
Requires user to have ALL specified permissions.

```javascript
import { requireAllPermissions } from '../../../common/decorators/index.js';

router.post('/articles', 
  requireAllPermissions('crear_articulos', 'gestionar_inventario'), 
  controller
);
```

### requireAnyPermission(...permissions)
Requires user to have AT LEAST ONE of the specified permissions.

```javascript
import { requireAnyPermission } from '../../../common/decorators/index.js';

router.get('/reports', 
  requireAnyPermission('ver_reportes', 'admin'), 
  controller
);
```

## Usage Example

```javascript
import express from 'express';
import { checkPermission, requireAllPermissions } from '../../../common/decorators/index.js';
import { verificarToken } from '../../../common/middlewares/auth.middleware.js';

const router = express.Router();

// Apply auth to all routes
router.use(verificarToken);

// Single permission
router.get('/', checkPermission('ver_articulos'), controller);

// Multiple permissions (ALL required)
router.post('/', 
  requireAllPermissions('crear_articulos', 'gestionar_inventario'), 
  controller
);

// Multiple permissions (ANY required)
router.put('/:id', 
  requireAnyPermission('editar_articulos', 'admin'), 
  controller
);
```

## Admin Override
Users with 'admin' role automatically have all permissions.
