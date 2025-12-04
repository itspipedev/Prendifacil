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
router.get("/usuarios", verificarPermiso("leer_usuario"), listarUsuarios);
router.get("/usuarios/:id", verificarPermiso("leer_usuario"), obtenerUsuarioPorId);
router.post("/usuarios", verificarPermiso("crear_usuario"), crearUsuario);
router.put("/usuarios/:id", verificarPermiso("actualizar_usuario"), actualizarUsuario);
router.delete("/usuarios/:id", verificarPermiso("eliminar_usuario"), eliminarUsuario);

// Rutas para gestión de roles
router.get("/roles", verificarPermiso("leer_usuario"), listarRoles);
router.put("/usuarios/:id/roles", verificarPermiso("actualizar_usuario"), cambiarRolesUsuario);

export default router;
