import express from "express";
import { verificarToken } from "../middlewares/auth.middleware.js";
import {
  prestamosPorUsuario,
  gananciasTotales,
  resumenMensual,
  resumenPrestamosActivos,
  ingresosPorInteresesMensuales,
  empenosPorTipoArticulo,
  historialEmpenosPorUsuario
} from "../controllers/reportes.controller.js";

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Reportes existentes
router.get("/usuario/:id_usuario", prestamosPorUsuario);
router.get("/ganancias", gananciasTotales);
router.get("/mensual", resumenMensual);

// Nuevos reportes
router.get("/resumen", resumenPrestamosActivos);
router.get("/ingresos-mensuales", ingresosPorInteresesMensuales);
router.get("/empenos-por-tipo", empenosPorTipoArticulo);
router.get("/historial-empenos/:id_usuario", historialEmpenosPorUsuario);

export default router;
