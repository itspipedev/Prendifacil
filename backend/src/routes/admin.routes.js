import express from "express";
import { protegerRuta } from "../middlewares/auth.middleware.js";
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
} from "../controllers/admin.controller.js";

const router = express.Router();

// Todas las rutas requieren token válido (JWT)
router.get("/usuarios", protegerRuta, listarUsuarios);
router.get("/usuarios/:id", protegerRuta, obtenerUsuarioPorId);
router.post("/usuarios", protegerRuta, crearUsuario);
router.put("/usuarios/:id", protegerRuta, actualizarUsuario);
router.delete("/usuarios/:id", protegerRuta, eliminarUsuario);

export default router;
