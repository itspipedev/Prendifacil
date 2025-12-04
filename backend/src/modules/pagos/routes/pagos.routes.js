import { Router } from "express";
import { registrarPago, obtenerPagosPorPrestamo, obtenerTodosLosPagos } from "../controllers/pagos.controller.js";

const router = Router();

router.post("/", registrarPago);
router.get("/", obtenerTodosLosPagos);
router.get("/prestamo/:id", obtenerPagosPorPrestamo);

export default router;
