import express from "express";
import { checkPermission } from "../../../common/decorators/index.js";
import { verificarToken } from "../../../common/middlewares/auth.middleware.js";
import { upload } from "../../../common/middlewares/upload.middleware.js";
import {
  listarArticulos,
  obtenerArticuloPorId,
  crearArticulo,
  actualizarArticulo,
  eliminarArticulo,
  obtenerArticulosPorTipo
} from "../controllers/articulos.controller.js";

const router = express.Router();

// All routes require authentication
router.use(verificarToken);

// List articles (requires 'ver_articulos' permission)
router.get("/", checkPermission('ver_articulos'), listarArticulos);

// Get articles by type
router.get("/tipo", checkPermission('ver_articulos'), obtenerArticulosPorTipo);

// Get article by ID
router.get("/:id", checkPermission('ver_articulos'), obtenerArticuloPorId);

// Create article with image
router.post("/", checkPermission('crear_articulos'), upload.single('imagen'), crearArticulo);

// Update article with image
router.put("/:id", checkPermission('editar_articulos'), upload.single('imagen'), actualizarArticulo);

// Delete article
router.delete("/:id", checkPermission('eliminar_articulos'), eliminarArticulo);

export default router;