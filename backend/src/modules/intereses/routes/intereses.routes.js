import express from "express";
import { verificarToken } from "../../../common/middlewares/auth.middleware.js";
import {
  registrarInteres,
  obtenerInteresPorId,
  listarInteresesPorEmpeño,
  historialInteresesPorCliente,
  historialInteresesPorMes,
  actualizarInteres,
  actualizarEstadoInteres,
  eliminarInteres,
  calcularInteresesAutomatico,
  listarIntereses
} from "../controllers/interes.controller.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Registrar interés
router.post("/", registrarInteres);

// Listar todos los intereses (con filtros opcionales)
router.get("/", listarIntereses);

// Listar intereses por empeño
router.get("/empeno/:id_empeno_fk", listarInteresesPorEmpeño);

// Historial de intereses por cliente
router.get("/cliente/:id_usuario", historialInteresesPorCliente);

// Historial de intereses por mes
router.get("/mes/:mes", historialInteresesPorMes);

// Obtener interés por ID
router.get("/:id", obtenerInteresPorId);

// Actualizar interés completo
router.put("/:id", actualizarInteres);

// Eliminar interés
router.delete("/:id", eliminarInteres);

// Calcular intereses automáticamente
router.post("/calcular-automatico", calcularInteresesAutomatico);

// Actualizar estado de interés (endpoint específico para estado)
router.put("/:id/estado", actualizarEstadoInteres);

export default router;
