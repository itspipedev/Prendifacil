import express from "express";
import {
  listarRoles,
  obtenerRolPorId,
  crearRol,
  actualizarRol,
  eliminarRol,
  asignarPermisoARol,
  desasignarPermisoDeRol
} from "../controllers/roles.controller.js";
import { verificarToken } from "../../../common/middlewares/auth.middleware.js";
import { authorize } from "../../../common/middlewares/authorization.middleware.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Listar roles - requiere permiso gestionar_roles
router.get("/", authorize("gestionar_roles"), listarRoles);

// Obtener rol por ID - requiere permiso gestionar_roles
router.get("/:id", authorize("gestionar_roles"), obtenerRolPorId);

// Crear rol - requiere permiso gestionar_roles
router.post("/", authorize("gestionar_roles"), crearRol);

// Actualizar rol - requiere permiso gestionar_roles
router.put("/:id", authorize("gestionar_roles"), actualizarRol);

// Eliminar rol - requiere permiso gestionar_roles
router.delete("/:id", authorize("gestionar_roles"), eliminarRol);

// Asignar permiso a rol - requiere permiso gestionar_roles
router.post("/:id/permisos", authorize("gestionar_roles"), asignarPermisoARol);

// Desasignar permiso de rol - requiere permiso gestionar_roles
router.delete("/:id/permisos/:id_permiso", authorize("gestionar_roles"), desasignarPermisoDeRol);

export default router;