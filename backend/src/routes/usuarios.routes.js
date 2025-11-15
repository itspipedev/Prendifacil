import express from "express";
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  buscarUsuarios
} from "../controllers/usuarios.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Listar usuarios con filtros y paginación
router.get("/", listarUsuarios);

// Buscar usuarios por nombre o identificación
router.get("/buscar", buscarUsuarios);

// Obtener usuario por ID
router.get("/:id", obtenerUsuarioPorId);

// Crear usuario
router.post("/", crearUsuario);

// Actualizar usuario
router.put("/:id", actualizarUsuario);

// Eliminar usuario
router.delete("/:id", eliminarUsuario);

export default router;