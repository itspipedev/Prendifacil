import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import {
  listarUsuarios,
  obtenerUsuarioPorId,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario,
  buscarUsuarios,
  actualizarPerfil,
  asignarPermisoAUsuario,
  desasignarPermisoDeUsuario
} from "../controllers/usuarios.controller.js";
import { verificarToken, verificarAccesoABAC } from "../../../common/middlewares/auth.middleware.js";
import { authorize } from "../../../common/middlewares/authorization.middleware.js";

// Configuración de multer para subida de archivos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads', 'avatars');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos de imagen'));
    }
  }
});

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Listar usuarios con filtros y paginación - requiere permiso ver_usuarios
router.get("/", authorize("ver_usuarios"), listarUsuarios);

// Buscar usuarios por nombre o identificación - requiere permiso ver_usuarios
router.get("/buscar", authorize("ver_usuarios"), buscarUsuarios);

// Obtener usuario por ID - ABAC: admin puede ver todos, usuarios solo su propio perfil
router.get("/:id", verificarAccesoABAC("usuario", "ver"), obtenerUsuarioPorId);

// Crear usuario - requiere permiso crear_usuarios
router.post("/", authorize("crear_usuarios"), crearUsuario);

// Actualizar perfil del usuario actual - cualquier usuario autenticado puede actualizar su propio perfil
router.patch("/profile", upload.single('avatar'), verificarToken, actualizarPerfil);

// Actualizar usuario - ABAC: admin puede actualizar todos, usuarios solo su propio perfil
router.put("/:id", verificarAccesoABAC("usuario", "actualizar"), actualizarUsuario);

// Eliminar usuario - requiere permiso eliminar_usuarios
router.delete("/:id", authorize("eliminar_usuarios"), eliminarUsuario);

// Asignar permiso directo a usuario - requiere permiso gestionar_usuarios
router.post("/:id/permisos", authorize("gestionar_usuarios"), asignarPermisoAUsuario);

// Desasignar permiso directo de usuario - requiere permiso gestionar_usuarios
router.delete("/:id/permisos/:id_permiso", authorize("gestionar_usuarios"), desasignarPermisoDeUsuario);

export default router;