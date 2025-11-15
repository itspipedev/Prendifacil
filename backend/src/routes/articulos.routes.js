import express from "express";
import {
  listarArticulos,
  obtenerArticuloPorId,
  crearArticulo,
  actualizarArticulo,
  eliminarArticulo,
  obtenerArticulosPorTipo
} from "../controllers/articulos.controller.js";
import { verificarToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Listar artículos con filtros
router.get("/", listarArticulos);

// Obtener artículos por tipo
router.get("/tipo", obtenerArticulosPorTipo);

// Obtener artículo por ID
router.get("/:id", obtenerArticuloPorId);

// Crear artículo
router.post("/", crearArticulo);

// Actualizar artículo
router.put("/:id", actualizarArticulo);

// Eliminar artículo
router.delete("/:id", eliminarArticulo);

export default router;