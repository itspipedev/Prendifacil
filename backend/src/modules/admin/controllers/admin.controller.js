import { prisma } from "../../../common/config/db.js";
import bcrypt from "bcryptjs";

// Obtener todos los roles disponibles
export const listarRoles = async (req, res) => {
  try {
    const roles = await prisma.rol.findMany({
      include: {
        permisos: {
          include: {
            permiso: true
          }
        }
      }
    });

    res.status(200).json(roles);
  } catch (error) {
    console.error("Error al listar roles:", error);
    res.status(500).json({ error: error.message });
  }
};

// Cambiar roles de un usuario
export const cambiarRolesUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { roles } = req.body;

    if (!roles || !Array.isArray(roles)) {
      return res.status(400).json({ msg: "Se requiere un array de roles" });
    }

    // Verificar que el usuario existe
    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario_pk: Number(id) }
    });

    if (!usuario) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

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

    // Obtener usuario actualizado con roles
    const usuarioActualizado = await prisma.usuario.findUnique({
      where: { id_usuario_pk: Number(id) },
      include: {
        roles: {
          include: {
            rol: true
          }
        }
      }
    });

    res.status(200).json({
      msg: "Roles actualizados correctamente",
      usuario: usuarioActualizado
    });
  } catch (error) {
    console.error("Error al cambiar roles:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los usuarios
export const listarUsuarios = async (req, res) => {
  try {
    const { page = 1, limit = 10, q, estado } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    // Build where clause
    const where = {};
    if (q) {
      where.OR = [
        { nombre_usuario: { contains: q, mode: 'insensitive' } },
        { correo_usuario: { contains: q, mode: 'insensitive' } },
        { identificacion: { contains: q, mode: 'insensitive' } }
      ];
    }
    if (estado) {
      where.estado = estado;
    }

    // Get total count
    const total = await prisma.usuario.count({ where });

    // Get paginated users
    const usuarios = await prisma.usuario.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { id_usuario_pk: "desc" },
      include: {
        roles: {
          include: {
            rol: true
          }
        },
        permissions: {
          include: {
            permiso: true
          }
        }
      },
    });

    // Transform usuarios to include role names
    const usuariosTransformados = usuarios.map(usuario => ({
      ...usuario,
      roles: usuario.roles.map(ur => ur.rol.nombre_rol)
    }));

    res.status(200).json({
      usuarios: usuariosTransformados,
      pagination: {
        total,
        pages: Math.ceil(total / Number(limit)),
        currentPage: Number(page),
        perPage: Number(limit)
      }
    });
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener un usuario por ID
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
        permissions: {
          include: {
            permiso: true
          }
        }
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
    const { nombre_usuario, identificacion, correo_usuario, password_usuario, telefono_usuario, direccion_usuario, roles, permisos } = req.body;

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
        estado: "activo"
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
    } else {
      // Asignar rol de usuario por defecto
      const userRole = await prisma.rol.findUnique({ where: { nombre_rol: "Usuario" } });
      if (userRole) {
        await prisma.userRole.create({
          data: {
            id_usuario_fk: nuevoUsuario.id_usuario_pk,
            id_rol_fk: userRole.id_rol_pk
          }
        });
      }
    }

    // Asignar permisos si se proporcionan
    if (permisos && Array.isArray(permisos)) {
      for (const permisoId of permisos) {
        await prisma.userPermission.create({
          data: {
            id_usuario_fk: nuevoUsuario.id_usuario_pk,
            id_permiso_fk: permisoId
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

// Actualizar usuario existente
export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_usuario, identificacion, correo_usuario, telefono_usuario, direccion_usuario, avatar, estado, password_usuario, roles, permisos } = req.body;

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
    if (avatar !== undefined) data.avatar = avatar;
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

    // Actualizar permisos si se proporcionan
    if (permisos && Array.isArray(permisos)) {
      // Eliminar permisos existentes
      await prisma.userPermission.deleteMany({
        where: { id_usuario_fk: Number(id) }
      });
      // Agregar nuevos permisos
      for (const permisoId of permisos) {
        await prisma.userPermission.create({
          data: {
            id_usuario_fk: Number(id),
            id_permiso_fk: permisoId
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
