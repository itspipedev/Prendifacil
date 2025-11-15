import { verificarToken as verificarTokenJWT } from "../utils/jwt.js";
import { prisma } from "../config/db.js";

// Verificar token JWT
export const verificarToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ msg: "Token requerido" });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = verificarTokenJWT(token);
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ msg: "Token inválido o expirado" });
  }
};

// Alias para compatibilidad
export const protegerRuta = verificarToken;

// Verificar permisos (RBAC)
export const verificarPermiso = (permisoRequerido) => {
  return async (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({ msg: "Usuario no autenticado" });
      }

      // Obtener roles del usuario
      const userRoles = await prisma.userRole.findMany({
        where: { id_usuario_fk: req.usuario.id },
        include: {
          rol: {
            include: {
              permisos: {
                include: {
                  permiso: true
                }
              }
            }
          }
        }
      });

      // Verificar si tiene el permiso
      const tienePermiso = userRoles.some(userRole =>
        userRole.rol.permisos.some(rp => rp.permiso.nombre_permiso === permisoRequerido)
      );

      if (!tienePermiso) {
        return res.status(403).json({ msg: "Acceso denegado: permiso insuficiente" });
      }

      next();
    } catch (error) {
      console.error("Error verificando permisos:", error);
      res.status(500).json({ error: error.message });
    }
  };
};

// Verificar rol específico
export const verificarRol = (rolRequerido) => {
  return async (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({ msg: "Usuario no autenticado" });
      }

      const userRoles = await prisma.userRole.findMany({
        where: { id_usuario_fk: req.usuario.id },
        include: { rol: true }
      });

      const tieneRol = userRoles.some(userRole => userRole.rol.nombre_rol === rolRequerido);

      if (!tieneRol) {
        return res.status(403).json({ msg: "Acceso denegado: rol insuficiente" });
      }

      next();
    } catch (error) {
      console.error("Error verificando rol:", error);
      res.status(500).json({ error: error.message });
    }
  };
};

// ABAC: Control de acceso basado en atributos
export const verificarAccesoABAC = (recurso, accion) => {
  return async (req, res, next) => {
    try {
      if (!req.usuario) {
        return res.status(401).json({ msg: "Usuario no autenticado" });
      }

      // Lógica ABAC básica: admin puede todo, usuarios solo sus propios recursos
      const userRoles = await prisma.userRole.findMany({
        where: { id_usuario_fk: req.usuario.id },
        include: { rol: true }
      });

      const esAdmin = userRoles.some(userRole => userRole.rol.nombre_rol === 'Admin');

      if (esAdmin) {
        return next(); // Admin puede acceder a todo
      }

      // Para recursos específicos, verificar propiedad
      if (recurso === 'usuario' && req.params.id && parseInt(req.params.id) !== req.usuario.id) {
        return res.status(403).json({ msg: "Acceso denegado: solo puedes acceder a tus propios datos" });
      }

      if (recurso === 'empeno') {
        const empeno = await prisma.empeño.findUnique({
          where: { id_empeno_pk: parseInt(req.params.id) }
        });
        if (empeno && empeno.id_usuario_fk !== req.usuario.id) {
          return res.status(403).json({ msg: "Acceso denegado: solo puedes acceder a tus propios empeños" });
        }
      }

      next();
    } catch (error) {
      console.error("Error en ABAC:", error);
      res.status(500).json({ error: error.message });
    }
  };
};
