import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";

// Listar todos los usuarios con filtros y paginación
export const listarUsuarios = async (req, res) => {
  try {
    const { nombre, identificacion, estado, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (nombre) where.nombre_usuario = { contains: nombre };
    if (identificacion) where.identificacion = { contains: identificacion };
    if (estado) where.estado = estado;

    const usuarios = await prisma.usuario.findMany({
      where,
      include: {
        roles: {
          include: {
            rol: true
          }
        }
      },
      skip,
      take: parseInt(limit),
      orderBy: { fecha_actualizacion: "desc" }
    });

    const total = await prisma.usuario.count({ where });

    res.status(200).json({
      usuarios,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener usuario por ID
export const obtenerUsuarioPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario_pk: Number(id) },
      include: {
        roles: {
          include: {
            rol: true
          }
        },
        empeños: {
          include: {
            articulos: true,
            prestamo: true
          }
        }
      }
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

// Crear usuario
export const crearUsuario = async (req, res) => {
  try {
    const { nombre_usuario, identificacion, correo_usuario, password_usuario, telefono_usuario, direccion_usuario, estado, roles } = req.body;

    // Validaciones
    if (!nombre_usuario || !identificacion || !correo_usuario || !password_usuario) {
      return res.status(400).json({ msg: "Campos requeridos: nombre, identificación, correo, contraseña" });
    }

    // Verificar duplicados
    const existeCorreo = await prisma.usuario.findUnique({ where: { correo_usuario } });
    if (existeCorreo) return res.status(409).json({ msg: "El correo ya está registrado" });

    const existeIdent = await prisma.usuario.findUnique({ where: { identificacion } });
    if (existeIdent) return res.status(409).json({ msg: "La identificación ya está registrada" });

    // Encriptar contraseña
    const hash = await bcrypt.hash(password_usuario, 10);

    const nuevoUsuario = await prisma.usuario.create({
      data: {
        nombre_usuario,
        identificacion,
        correo_usuario,
        telefono_usuario,
        direccion_usuario,
        password_usuario: hash,
        estado: estado || "activo"
      }
    });

    // Asignar roles si se proporcionan
    if (roles && Array.isArray(roles)) {
      for (const rolId of roles) {
        await prisma.userRole.create({
          data: {
            id_usuario_fk: nuevoUsuario.id_usuario_pk,
            id_rol_fk: rolId
          }
        });
      }
    }

    res.status(201).json({ msg: "Usuario creado correctamente", usuario: nuevoUsuario });
  } catch (error) {
    console.error("Error al crear usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar usuario
export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_usuario, identificacion, correo_usuario, telefono_usuario, direccion_usuario, estado, password_usuario, roles } = req.body;

    const data = {};

    if (nombre_usuario) data.nombre_usuario = nombre_usuario;
    if (identificacion) {
      const existe = await prisma.usuario.findUnique({ where: { identificacion } });
      if (existe && existe.id_usuario_pk !== Number(id)) return res.status(409).json({ msg: "La identificación ya está registrada" });
      data.identificacion = identificacion;
    }
    if (correo_usuario) {
      const existe = await prisma.usuario.findUnique({ where: { correo_usuario } });
      if (existe && existe.id_usuario_pk !== Number(id)) return res.status(409).json({ msg: "El correo ya está registrado" });
      data.correo_usuario = correo_usuario;
    }
    if (telefono_usuario !== undefined) data.telefono_usuario = telefono_usuario;
    if (direccion_usuario !== undefined) data.direccion_usuario = direccion_usuario;
    if (estado) data.estado = estado;
    if (password_usuario) data.password_usuario = await bcrypt.hash(password_usuario, 10);

    const actualizado = await prisma.usuario.update({
      where: { id_usuario_pk: Number(id) },
      data
    });

    // Actualizar roles si se proporcionan
    if (roles && Array.isArray(roles)) {
      // Eliminar roles existentes
      await prisma.userRole.deleteMany({
        where: { id_usuario_fk: Number(id) }
      });
      // Agregar nuevos roles
      for (const rolId of roles) {
        await prisma.userRole.create({
          data: {
            id_usuario_fk: Number(id),
            id_rol_fk: rolId
          }
        });
      }
    }

    res.status(200).json({ msg: "Usuario actualizado correctamente", usuario: actualizado });
  } catch (error) {
    console.error("Error al actualizar usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar usuario
export const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si tiene empeños activos
    const empeñosActivos = await prisma.empeño.count({
      where: {
        id_usuario_fk: Number(id),
        estado: "activo"
      }
    });

    if (empeñosActivos > 0) {
      return res.status(400).json({ msg: "No se puede eliminar usuario con empeños activos" });
    }

    await prisma.usuario.delete({
      where: { id_usuario_pk: Number(id) }
    });

    res.status(200).json({ msg: "Usuario eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Buscar usuarios por nombre o identificación
export const buscarUsuarios = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ msg: "Parámetro de búsqueda 'q' requerido" });
    }

    const usuarios = await prisma.usuario.findMany({
      where: {
        OR: [
          { nombre_usuario: { contains: q } },
          { identificacion: { contains: q } }
        ]
      },
      include: {
        roles: {
          include: {
            rol: true
          }
        }
      },
      take: 20
    });

    res.status(200).json(usuarios);
  } catch (error) {
    console.error("Error al buscar usuarios:", error);
    res.status(500).json({ error: error.message });
  }
};