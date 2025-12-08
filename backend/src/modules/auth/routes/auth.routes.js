import express from "express";
import multer from "multer";
import { verificarToken } from "../../../common/middlewares/auth.middleware.js";
import { registrar, login, logout } from "../controllers/auth.controller.js";

const router = express.Router();

// Configuración de multer para avatar
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/avatars/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + '.' + file.mimetype.split('/')[1]);
  }
});

const upload = multer({ storage: storage });

router.post("/register", upload.single('avatar'), registrar);
router.post("/login", login);
router.post("/logout", verificarToken, logout);

export default router;
