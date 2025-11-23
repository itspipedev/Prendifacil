export const authorize = (permission) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ msg: "Usuario no autenticado" });
    }

    if (!req.user.permisos || !req.user.permisos.includes(permission)) {
      return res.status(403).json({ msg: "Acceso denegado: permiso insuficiente" });
    }

    next();
  };
};