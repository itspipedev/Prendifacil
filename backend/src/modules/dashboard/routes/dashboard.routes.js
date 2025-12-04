import express from "express";
import { protegerRuta } from "../../../common/middlewares/auth.middleware.js";
import { obtenerResumenGeneral } from "../controllers/dashboard.controller.js";

const router = express.Router();

// Ruta protegida solo para el admin
router.get("/resumen", protegerRuta, obtenerResumenGeneral);

export default router;
