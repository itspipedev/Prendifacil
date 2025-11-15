import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generarToken } from "../utils/jwt.js";

export const registrar = async (req, res) => {
  try {
    const { nombre_usuario, identificacion, correo_usuario, password_usuario } = req.body;

    // Validaciones
    if (!nombre_usuario || !identificacion || !correo_usuario || !password_usuario) {
      return res.status(400).json({ msg: "Todos los campos son requeridos" });
    }

    const existeCorreo = await prisma.usuario.findUnique({ where: { correo_usuario } });
    if (existeCorreo) return res.status(400).json({ msg: "El correo ya está registrado" });

    const existeIdent = await prisma.usuario.findUnique({ where: { identificacion } });
    if (existeIdent) return res.status(400).json({ msg: "La identificación ya está registrada" });

    const hash = await bcrypt.hash(password_usuario, 10);
    const nuevo = await prisma.usuario.create({
      data: {
        nombre_usuario,
        identificacion,
        correo_usuario,
        password_usuario: hash,
        estado: "activo"
      },
    });

    // Asignar rol de usuario por defecto
    const userRole = await prisma.rol.findUnique({ where: { nombre_rol: "Usuario" } });
    if (userRole) {
      await prisma.userRole.create({
        data: {
          id_usuario_fk: nuevo.id_usuario_pk,
          id_rol_fk: userRole.id_rol_pk
        }
      });
    }

    const token = generarToken(nuevo);
    const userResponse = {
      id: nuevo.id_usuario_pk,
      nombre_usuario: nuevo.nombre_usuario,
      correo_usuario: nuevo.correo_usuario,
      roles: userRole ? [userRole.nombre_rol] : []
    };

    res.status(201).json({
      msg: "Usuario registrado con éxito",
      token,
      user: userResponse
    });
  } catch (error) {
    console.error("Error en registro:", error);
    res.status(500).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { correo_usuario, password_usuario } = req.body;

    if (!correo_usuario || !password_usuario) {
      return res.status(400).json({ msg: "Correo y contraseña son requeridos" });
    }

    const user = await prisma.usuario.findUnique({
      where: { correo_usuario },
      include: {
        roles: {
          include: {
            rol: true
          }
        }
      }
    });

    if (!user) return res.status(404).json({ msg: "Usuario no encontrado" });

    if (user.estado !== "activo") {
      return res.status(403).json({ msg: "Usuario inactivo o suspendido" });
    }

    const valido = await bcrypt.compare(password_usuario, user.password_usuario);
    if (!valido) return res.status(401).json({ msg: "Contraseña incorrecta" });

    const token = generarToken(user);
    const userResponse = {
      id: user.id_usuario_pk,
      nombre_usuario: user.nombre_usuario,
      correo_usuario: user.correo_usuario,
      roles: user.roles.map(ur => ur.rol.nombre_rol)
    };

    res.json({
      msg: "Inicio de sesión exitoso",
      token,
      user: userResponse
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ error: error.message });
  }
};
