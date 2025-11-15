import express from "express";
import { protegerRuta } from "../middlewares/auth.middleware.js";
import {
  crearEmpeno,
  listarEmpenos,
  listarEmpenosDisponibles,
  obtenerEmpenoPorId,
  actualizarEmpeno,
  eliminarEmpeno,
} from "../controllers/empeno.controller.js";

const router = express.Router();

router.post("/empenos", protegerRuta, crearEmpeno);
router.get("/empenos", protegerRuta, listarEmpenos);
router.get("/empenos/disponibles", protegerRuta, listarEmpenosDisponibles);
router.get("/empenos/:id", protegerRuta, obtenerEmpenoPorId);
router.put("/empenos/:id", protegerRuta, actualizarEmpeno);
router.delete("/empenos/:id", protegerRuta, eliminarEmpeno);

export default router;
