import { prisma } from "../../../common/config/db.js";
import bcrypt from "bcryptjs";

// Listar todos los usuarios con filtros y paginación
export const listarUsuarios = async (req, res) => {
  try {
    const { nombre, identificacion, estado, page = 1, limit = 10, q } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (q) {
      where.OR = [
        { nombre_usuario: { contains: q, mode: 'insensitive' } },
        { identificacion: { contains: q, mode: 'insensitive' } }
      ];
    } else {
      if (nombre) where.nombre_usuario = { contains: nombre, mode: 'insensitive' };
      if (identificacion) where.identificacion = { contains: identificacion, mode: 'insensitive' };
      if (estado) where.estado = estado;
    }

    const usuarios = await prisma.usuario.findMany({
      where,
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
        permissions: {
          include: {
            permiso: true
          }
        },
        empeños: {
          include: {
            articulos: true,
            prestamos: true
          }
        }
      }
    });

    if (!usuario) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    // Formatear respuesta similar al auth controller
    const userResponse = {
      ...usuario,
      roles: usuario.roles.map(ur => ur.rol.nombre_rol),
      permissions: usuario.permissions.map(up => up.permiso.nombre_permiso)
    };

    res.status(200).json(userResponse);
  } catch (error) {
    console.error("Error al obtener usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Crear usuario
export const crearUsuario = async (req, res) => {
  try {
    const { nombre_usuario, identificacion, correo_usuario, password_usuario, telefono_usuario, direccion_usuario, avatar, estado, roles, permisos } = req.body;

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
        avatar,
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

// Actualizar usuario
export const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    req.body = req.body || {};
    const { nombre_usuario = '', identificacion = '', correo_usuario = '', telefono_usuario = '', direccion_usuario = '', avatar = '', estado = '', password_usuario = '', roles = [], permisos = [] } = req.body;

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
          { nombre_usuario: { contains: q, mode: 'insensitive' } },
          { identificacion: { contains: q, mode: 'insensitive' } }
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

// Actualizar perfil del usuario actual
export const actualizarPerfil = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'No autorizado' });
  }
  try {
    req.body = req.body || {};
    const userId = req.user.id_usuario_pk;
    const { nombre_usuario = '', correo_usuario = '', telefono_usuario = '', direccion_usuario = '' } = req.body;

    // Validaciones básicas
    if (nombre_usuario && nombre_usuario.length < 2) {
      return res.status(400).json({ msg: "El nombre debe tener al menos 2 caracteres" });
    }
    if (telefono_usuario && !/^\d*$/.test(telefono_usuario)) {
      return res.status(400).json({ msg: "El teléfono debe contener solo números" });
    }

    const data = {};

    // Actualizar nombre si se proporciona (incluso si es vacío)
    if (nombre_usuario !== undefined && nombre_usuario !== '') {
      data.nombre_usuario = nombre_usuario;
    }
    
    // Actualizar correo si se proporciona
    if (correo_usuario !== undefined && correo_usuario !== '') {
      const existe = await prisma.usuario.findUnique({ where: { correo_usuario } });
      if (existe && existe.id_usuario_pk !== userId) {
        return res.status(409).json({ msg: "El correo ya está registrado" });
      }
      data.correo_usuario = correo_usuario;
    }
    
    // Actualizar teléfono y dirección (pueden ser vacíos o null)
    // Solo actualizar si se proporciona un valor (incluso si es vacío para limpiar)
    if (telefono_usuario !== undefined) {
      data.telefono_usuario = telefono_usuario || null; // Guardar null si está vacío
    }
    if (direccion_usuario !== undefined) {
      data.direccion_usuario = direccion_usuario || null; // Guardar null si está vacío
    }

    // Manejar cambio de contraseña si se proporcionan los campos
    if (req.body.current_password && req.body.new_password && req.body.confirm_password) {
      if (req.body.new_password !== req.body.confirm_password) {
        return res.status(400).json({ msg: "Las contraseñas no coinciden" });
      }
      if (req.body.new_password.length < 6) {
        return res.status(400).json({ msg: "La nueva contraseña debe tener al menos 6 caracteres" });
      }
      const user = await prisma.usuario.findUnique({ where: { id_usuario_pk: userId } });
      if (!user) {
        return res.status(404).json({ msg: "Usuario no encontrado" });
      }
      const isValid = await bcrypt.compare(req.body.current_password, user.password_usuario);
      if (!isValid) {
        return res.status(400).json({ msg: "Contraseña actual incorrecta" });
      }
      data.password_usuario = await bcrypt.hash(req.body.new_password, 10);
    }

    // Manejar avatar si se subió
    if (req.file) {
      data.avatar = `http://localhost:3001/uploads/avatars/${req.file.filename}`;
    }

    const actualizado = await prisma.usuario.update({
      where: { id_usuario_pk: userId },
      data,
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
      }
    });

    // Formatear respuesta para incluir roles y permisos como arrays de strings
    const userResponse = {
      ...actualizado,
      roles: actualizado.roles.map(ur => ur.rol.nombre_rol),
      permissions: actualizado.permissions.map(up => up.permiso.nombre_permiso)
    };

    res.status(200).json({ msg: "Perfil actualizado correctamente", usuario: userResponse });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    res.status(500).json({ error: error.message });
  }
};
// Asignar permiso directo a usuario
export const asignarPermisoAUsuario = async (req, res) => {
  try {
    const { id } = req.params; // id del usuario
    const { id_permiso } = req.body;

    if (!id_permiso) {
      return res.status(400).json({ msg: "Campo requerido: id_permiso" });
    }

    // Verificar si ya está asignado
    const existe = await prisma.userPermission.findUnique({
      where: {
        id_usuario_fk_id_permiso_fk: {
          id_usuario_fk: Number(id),
          id_permiso_fk: Number(id_permiso)
        }
      }
    });

    if (existe) {
      return res.status(409).json({ msg: "El permiso ya está asignado a este usuario" });
    }

    const asignacion = await prisma.userPermission.create({
      data: {
        id_usuario_fk: Number(id),
        id_permiso_fk: Number(id_permiso)
      }
    });

    res.status(201).json({ msg: "Permiso asignado al usuario correctamente", asignacion });
  } catch (error) {
    console.error("Error al asignar permiso al usuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Desasignar permiso directo de usuario
export const desasignarPermisoDeUsuario = async (req, res) => {
  try {
    const { id, id_permiso } = req.params; // id del usuario y id del permiso

    const asignacion = await prisma.userPermission.findUnique({
      where: {
        id_usuario_fk_id_permiso_fk: {
          id_usuario_fk: Number(id),
          id_permiso_fk: Number(id_permiso)
        }
      }
    });

    if (!asignacion) {
      return res.status(404).json({ msg: "Asignación no encontrada" });
    }

    await prisma.userPermission.delete({
      where: {
        id_usuario_fk_id_permiso_fk: {
          id_usuario_fk: Number(id),
          id_permiso_fk: Number(id_permiso)
        }
      }
    });

    res.status(200).json({ msg: "Permiso desasignado del usuario correctamente" });
  } catch (error) {
    console.error("Error al desasignar permiso del usuario:", error);
    res.status(500).json({ error: error.message });
  }
};