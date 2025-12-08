import express from "express";
import { verificarToken, verificarPermiso } from "../../../common/middlewares/auth.middleware.js";
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  listarRoles,
  cambiarRolesUsuario,
} from "../controllers/admin.controller.js";

const router = express.Router();

// Todas las rutas requieren token válido (JWT) y rol Admin
router.use(verificarToken);

// Rutas específicas requieren permisos específicos
router.get("/usuarios", verificarPermiso("ver_usuarios"), listarUsuarios);
router.get("/usuarios/:id", verificarPermiso("ver_usuarios"), obtenerUsuarioPorId);
router.post("/usuarios", verificarPermiso("crear_usuarios"), crearUsuario);
router.put("/usuarios/:id", verificarPermiso("actualizar_usuarios"), actualizarUsuario);
router.delete("/usuarios/:id", verificarPermiso("eliminar_usuarios"), eliminarUsuario);

// Rutas para gestión de roles
router.get("/roles", verificarPermiso("gestionar_roles"), listarRoles);
router.put("/usuarios/:id/roles", verificarPermiso("gestionar_roles"), cambiarRolesUsuario);

export default router;
