import { prisma } from "../../../common/config/db.js";

// Listar todos los roles con filtros y paginación
export const listarRoles = async (req, res) => {
  try {
    const { nombre, page = 1, limit = 10, q } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (q) {
      where.OR = [
        { nombre_rol: { contains: q } },
        { descripcion: { contains: q } }
      ];
    } else {
      if (nombre) where.nombre_rol = { contains: nombre };
    }

    const roles = await prisma.rol.findMany({
      where,
      include: {
        permisos: {
          include: {
            permiso: true
          }
        },
        usuarios: {
          include: {
            usuario: true
          }
        }
      },
      skip,
      take: parseInt(limit),
      orderBy: { nombre_rol: "asc" }
    });

    const total = await prisma.rol.count({ where });

    res.status(200).json({
      roles,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error al listar roles:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener rol por ID
export const obtenerRolPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const rol = await prisma.rol.findUnique({
      where: { id_rol_pk: Number(id) },
      include: {
        permisos: {
          include: {
            permiso: true
          }
        },
        usuarios: {
          include: {
            usuario: true
          }
        }
      }
    });

    if (!rol) {
      return res.status(404).json({ msg: "Rol no encontrado" });
    }

    res.status(200).json(rol);
  } catch (error) {
    console.error("Error al obtener rol:", error);
    res.status(500).json({ error: error.message });
  }
};

// Crear rol
export const crearRol = async (req, res) => {
  try {
    const { nombre_rol, descripcion, permisos } = req.body;

    // Validaciones
    if (!nombre_rol) {
      return res.status(400).json({ msg: "Campo requerido: nombre_rol" });
    }

    // Verificar duplicados
    const existe = await prisma.rol.findUnique({ where: { nombre_rol } });
    if (existe) return res.status(409).json({ msg: "El rol ya existe" });

    const nuevoRol = await prisma.rol.create({
      data: {
        nombre_rol,
        descripcion
      }
    });

    // Asignar permisos si se proporcionan
    if (permisos && Array.isArray(permisos)) {
      for (const permisoId of permisos) {
        await prisma.rolePermission.create({
          data: {
            id_rol_fk: nuevoRol.id_rol_pk,
            id_permiso_fk: permisoId
          }
        });
      }
    }

    res.status(201).json({ msg: "Rol creado correctamente", rol: nuevoRol });
  } catch (error) {
    console.error("Error al crear rol:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar rol
export const actualizarRol = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_rol, descripcion, permisos } = req.body;

    const data = {};

    if (nombre_rol) {
      const existe = await prisma.rol.findUnique({ where: { nombre_rol } });
      if (existe && existe.id_rol_pk !== Number(id)) return res.status(409).json({ msg: "El nombre del rol ya está en uso" });
      data.nombre_rol = nombre_rol;
    }
    if (descripcion !== undefined) data.descripcion = descripcion;

    const actualizado = await prisma.rol.update({
      where: { id_rol_pk: Number(id) },
      data
    });

    // Actualizar permisos si se proporcionan
    if (permisos && Array.isArray(permisos)) {
      // Eliminar permisos existentes
      await prisma.rolePermission.deleteMany({
        where: { id_rol_fk: Number(id) }
      });
      // Agregar nuevos permisos
      for (const permisoId of permisos) {
        await prisma.rolePermission.create({
          data: {
            id_rol_fk: Number(id),
            id_permiso_fk: permisoId
          }
        });
      }
    }

    res.status(200).json({ msg: "Rol actualizado correctamente", rol: actualizado });
  } catch (error) {
    console.error("Error al actualizar rol:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar rol
export const eliminarRol = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si tiene usuarios asignados
    const usuariosAsignados = await prisma.userRole.count({
      where: { id_rol_fk: Number(id) }
    });

    if (usuariosAsignados > 0) {
      return res.status(400).json({ msg: "No se puede eliminar rol asignado a usuarios" });
    }

    await prisma.rol.delete({
      where: { id_rol_pk: Number(id) }
    });

    res.status(200).json({ msg: "Rol eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar rol:", error);
    res.status(500).json({ error: error.message });
  }
};

// Asignar permiso a rol
export const asignarPermisoARol = async (req, res) => {
  try {
    const { id } = req.params; // id del rol
    const { id_permiso } = req.body;

    if (!id_permiso) {
      return res.status(400).json({ msg: "Campo requerido: id_permiso" });
    }

    // Verificar si ya está asignado
    const existe = await prisma.rolePermission.findUnique({
      where: {
        id_rol_fk_id_permiso_fk: {
          id_rol_fk: Number(id),
          id_permiso_fk: Number(id_permiso)
        }
      }
    });

    if (existe) {
      return res.status(409).json({ msg: "El permiso ya está asignado a este rol" });
    }

    const asignacion = await prisma.rolePermission.create({
      data: {
        id_rol_fk: Number(id),
        id_permiso_fk: Number(id_permiso)
      }
    });

    res.status(201).json({ msg: "Permiso asignado al rol correctamente", asignacion });
  } catch (error) {
    console.error("Error al asignar permiso al rol:", error);
    res.status(500).json({ error: error.message });
  }
};

// Desasignar permiso de rol
export const desasignarPermisoDeRol = async (req, res) => {
  try {
    const { id, id_permiso } = req.params; // id del rol y id del permiso

    const asignacion = await prisma.rolePermission.findUnique({
      where: {
        id_rol_fk_id_permiso_fk: {
          id_rol_fk: Number(id),
          id_permiso_fk: Number(id_permiso)
        }
      }
    });

    if (!asignacion) {
      return res.status(404).json({ msg: "Asignación no encontrada" });
    }

    await prisma.rolePermission.delete({
      where: {
        id_rol_fk_id_permiso_fk: {
          id_rol_fk: Number(id),
          id_permiso_fk: Number(id_permiso)
        }
      }
    });

    res.status(200).json({ msg: "Permiso desasignado del rol correctamente" });
  } catch (error) {
    console.error("Error al desasignar permiso del rol:", error);
    res.status(500).json({ error: error.message });
  }
};