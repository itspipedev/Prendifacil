/**
 * Permission Decorator
 * Middleware to check if user has required permission
 */

const checkPermission = (requiredPermission) => {
  return (req, res, next) => {
    try {
      // Get user from request (set by auth middleware)
      const user = req.user;

      if (!user) {
        return res.status(401).json({ 
          error: 'No autorizado',
          message: 'Usuario no autenticado' 
        });
      }

      // Admin has all permissions
      if (user.roles?.some(role => role.nombre_rol?.toLowerCase() === 'admin')) {
        return next();
      }

      // Check if user has the required permission
      const hasPermission = user.permisos?.some(
        permiso => permiso.nombre_permiso === requiredPermission
      );

      if (!hasPermission) {
        return res.status(403).json({ 
          error: 'Acceso denegado',
          message: `No tienes permiso para: ${requiredPermission}` 
        });
      }

      next();
    } catch (error) {
      console.error('Error checking permission:', error);
      res.status(500).json({ 
        error: 'Error del servidor',
        message: 'Error al verificar permisos' 
      });
    }
  };
};

/**
 * Require multiple permissions (user must have ALL)
 */
const requireAllPermissions = (...permissions) => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({ error: 'No autorizado' });
      }

      // Admin has all permissions
      if (user.roles?.some(role => role.nombre_rol?.toLowerCase() === 'admin')) {
        return next();
      }

      // Check if user has ALL required permissions
      const hasAllPermissions = permissions.every(permission =>
        user.permisos?.some(permiso => permiso.nombre_permiso === permission)
      );

      if (!hasAllPermissions) {
        return res.status(403).json({ 
          error: 'Acceso denegado',
          message: 'No tienes todos los permisos requeridos' 
        });
      }

      next();
    } catch (error) {
      console.error('Error checking permissions:', error);
      res.status(500).json({ error: 'Error del servidor' });
    }
  };
};

/**
 * Require any of the permissions (user must have AT LEAST ONE)
 */
const requireAnyPermission = (...permissions) => {
  return (req, res, next) => {
    try {
      const user = req.user;

      if (!user) {
        return res.status(401).json({ error: 'No autorizado' });
      }

      // Admin has all permissions
      if (user.roles?.some(role => role.nombre_rol?.toLowerCase() === 'admin')) {
        return next();
      }

      // Check if user has ANY of the required permissions
      const hasAnyPermission = permissions.some(permission =>
        user.permisos?.some(permiso => permiso.nombre_permiso === permission)
      );

      if (!hasAnyPermission) {
        return res.status(403).json({ 
          error: 'Acceso denegado',
          message: 'No tienes ninguno de los permisos requeridos' 
        });
      }

      next();
    } catch (error) {
      console.error('Error checking permissions:', error);
      res.status(500).json({ error: 'Error del servidor' });
    }
  };
};

export { checkPermission, requireAllPermissions, requireAnyPermission };
