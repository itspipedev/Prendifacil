import express from "express";
import {
  listarPermisos,
  obtenerPermisoPorId,
  crearPermiso,
  actualizarPermiso,
  eliminarPermiso
} from "../controllers/permissions.controller.js";
import { verificarToken } from "../../../common/middlewares/auth.middleware.js";
import { authorize } from "../../../common/middlewares/authorization.middleware.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Listar permisos - requiere permiso gestionar_permisos
router.get("/", authorize("gestionar_permisos"), listarPermisos);

// Obtener permiso por ID - requiere permiso gestionar_permisos
router.get("/:id", authorize("gestionar_permisos"), obtenerPermisoPorId);

// Crear permiso - requiere permiso gestionar_permisos
router.post("/", authorize("gestionar_permisos"), crearPermiso);

// Actualizar permiso - requiere permiso gestionar_permisos
router.put("/:id", authorize("gestionar_permisos"), actualizarPermiso);

// Eliminar permiso - requiere permiso gestionar_permisos
router.delete("/:id", authorize("gestionar_permisos"), eliminarPermiso);

export default router;