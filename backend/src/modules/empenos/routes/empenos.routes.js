import express from "express";
import { protegerRuta } from "../../../common/middlewares/auth.middleware.js";
import {
  crearEmpeno,
  listarEmpenos,
  listarEmpenosDisponibles,
  obtenerEmpenoPorId,
  actualizarEmpeno,
  eliminarEmpeno,
  agregarPrestamoAEmpeno,
  agregarArticuloAEmpeño,
} from "../controllers/empeno.controller.js";

const router = express.Router();

router.post("/empenos", protegerRuta, crearEmpeno);
router.post("/empenos/:id/prestamos", protegerRuta, agregarPrestamoAEmpeno);
router.post("/empenos/:id/articulos", protegerRuta, agregarArticuloAEmpeño);
router.get("/empenos", protegerRuta, listarEmpenos);
router.get("/empenos/disponibles", protegerRuta, listarEmpenosDisponibles);
router.get("/empenos/:id", protegerRuta, obtenerEmpenoPorId);
router.put("/empenos/:id", protegerRuta, actualizarEmpeno);
router.delete("/empenos/:id", protegerRuta, eliminarEmpeno);

export default router;
