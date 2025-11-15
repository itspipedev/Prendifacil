import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";

// Verifica si el usuario autenticado es admin
const esAdmin = (req, res) => {
  if (req.usuario.rol_usuario !== "admin" && req.usuario.correo_usuario !== "admin@gmail.com") {
    res.status(403).json({ msg: "Acceso denegado: solo admin" });
    return false;
  }
  return true;
};

// Obtener todos los usuarios
export const listarUsuarios = async (req, res) => {
  try {
    if (!esAdmin(req, res)) return;

    const usuarios = await prisma.usuario.findMany({
      orderBy: { id_usuario_pk: "asc" },
      select: {
        id_usuario_pk: true,
        nombre_usuario: true,
        identificacion: true,
        correo_usuario: true,
        telefono_usuario: true,
        direccion_usuario: true,
        rol_usuario: true,
        creado_en: true,
      },
    });

    res.status(200).json(usuarios);
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener un usuario por ID
export const obtenerUsuarioPorId = async (req, res) => {
  try {
    if (!esAdmin(req, res)) return;

    const { id } = req.params;

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario_pk: Number(id) },
      select: {
        id_usuario_pk: true,
        nombre_usuario: true,
        identificacion: true,
        correo_usuario: true,
        telefono_usuario: true,
        direccion_usuario: true,
        rol_usuario: true,
        creado_en: true,
      },
    });

    if (!usuario) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    res.status(200).json(usuario);
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Crear un nuevo usuario (solo admin)
export const crearUsuario = async (req, res) => {
  try {
    if (!esAdmin(req, res)) return;

    const { nombre_usuario, identificacion, correo_usuario, password_usuario, telefono_usuario, direccion_usuario, rol_usuario } = req.body;

    // Verificar correo duplicado
    const existe = await prisma.usuario.findUnique({ where: { correo_usuario } });
    if (existe) return res.status(400).json({ msg: "El correo ya está registrado" });

    // Encriptar contraseña
    const hash = await bcrypt.hash(password_usuario, 10);

    const nuevo = await prisma.usuario.create({
      data: {
        nombre_usuario,
        identificacion,
        correo_usuario,
        telefono_usuario,
        direccion_usuario,
        password_usuario: hash,
        rol_usuario: rol_usuario || "admin",
      },
    });

    res.status(201).json({ msg: "Usuario creado por admin", usuario: nuevo });
  } catch (error) {
    console.error("Error al crear usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar usuario existente
export const actualizarUsuario = async (req, res) => {
  try {
    if (!esAdmin(req, res)) return;

    const { id } = req.params;
    const { nombre_usuario, telefono_usuario, direccion_usuario, password_usuario, rol_usuario } = req.body;

    const data = {};

    if (nombre_usuario) data.nombre_usuario = nombre_usuario;
    if (telefono_usuario) data.telefono_usuario = telefono_usuario;
    if (direccion_usuario) data.direccion_usuario = direccion_usuario;
    if (rol_usuario) data.rol_usuario = rol_usuario;

    if (password_usuario) {
      data.password_usuario = await bcrypt.hash(password_usuario, 10);
    }

    const actualizado = await prisma.usuario.update({
      where: { id_usuario_pk: Number(id) },
      data,
    });

    res.status(200).json({ msg: "Usuario actualizado correctamente", usuario: actualizado });
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar usuario
export const eliminarUsuario = async (req, res) => {
  try {
    if (!esAdmin(req, res)) return;

    const { id } = req.params;

    await prisma.usuario.delete({
      where: { id_usuario_pk: Number(id) },
    });

    res.status(200).json({ msg: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ error: error.message });
  }
};
