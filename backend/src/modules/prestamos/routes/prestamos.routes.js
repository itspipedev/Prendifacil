import express from "express";
import { protegerRuta } from "../../../common/middlewares/auth.middleware.js";
import {
  crearPrestamo,
  listarPrestamos,
  obtenerPrestamoPorId,
  actualizarPrestamo,
  eliminarPrestamo,
} from "../controllers/prestamo.controller.js";

const router = express.Router();

router.post("/prestamos", protegerRuta, crearPrestamo);
router.get("/prestamos", protegerRuta, listarPrestamos);
router.get("/prestamos/:id", protegerRuta, obtenerPrestamoPorId);
router.put("/prestamos/:id", protegerRuta, actualizarPrestamo);
router.delete("/prestamos/:id", protegerRuta, eliminarPrestamo);

export default router;
