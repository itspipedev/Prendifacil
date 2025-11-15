import express from "express";
import { verificarToken } from "../middlewares/auth.middleware.js";
import {
  registrarInteres,
  listarInteresesPorPrestamo,
  historialInteresesPorCliente,
  historialInteresesPorMes,
  actualizarEstadoInteres
} from "../controllers/interes.controller.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Registrar interés
router.post("/", registrarInteres);

// Listar intereses por préstamo
router.get("/prestamo/:id_prestamo_fk", listarInteresesPorPrestamo);

// Historial de intereses por cliente
router.get("/cliente/:id_usuario", historialInteresesPorCliente);

// Historial de intereses por mes
router.get("/mes/:mes", historialInteresesPorMes);

// Actualizar estado de interés
router.put("/:id", actualizarEstadoInteres);

export default router;
