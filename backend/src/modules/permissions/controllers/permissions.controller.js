import { prisma } from "../../../common/config/db.js";

// Listar todos los permisos con filtros y paginación
export const listarPermisos = async (req, res) => {
  try {
    const { nombre, page = 1, limit = 10, q } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (q) {
      where.OR = [
        { nombre_permiso: { contains: q } },
        { descripcion: { contains: q } }
      ];
    } else {
      if (nombre) where.nombre_permiso = { contains: nombre };
    }

    const permisos = await prisma.permission.findMany({
      where,
      skip,
      take: parseInt(limit),
      orderBy: { nombre_permiso: "asc" }
    });

    const total = await prisma.permission.count({ where });

    res.status(200).json({
      permisos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error al listar permisos:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener permiso por ID
export const obtenerPermisoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const permiso = await prisma.permission.findUnique({
      where: { id_permiso_pk: Number(id) },
      include: {
        roles: {
          include: {
            rol: true
          }
        },
        users: {
          include: {
            usuario: true
          }
        }
      }
    });

    if (!permiso) {
      return res.status(404).json({ msg: "Permiso no encontrado" });
    }

    res.status(200).json(permiso);
  } catch (error) {
    console.error("Error al obtener permiso:", error);
    res.status(500).json({ error: error.message });
  }
};

// Crear permiso
export const crearPermiso = async (req, res) => {
  try {
    const { nombre_permiso, descripcion } = req.body;

    // Validaciones
    if (!nombre_permiso) {
      return res.status(400).json({ msg: "Campo requerido: nombre_permiso" });
    }

    // Verificar duplicados
    const existe = await prisma.permission.findUnique({ where: { nombre_permiso } });
    if (existe) return res.status(409).json({ msg: "El permiso ya existe" });

    const nuevoPermiso = await prisma.permission.create({
      data: {
        nombre_permiso,
        descripcion
      }
    });

    res.status(201).json({ msg: "Permiso creado correctamente", permiso: nuevoPermiso });
  } catch (error) {
    console.error("Error al crear permiso:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar permiso
export const actualizarPermiso = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_permiso, descripcion } = req.body;

    const data = {};

    if (nombre_permiso) {
      const existe = await prisma.permission.findUnique({ where: { nombre_permiso } });
      if (existe && existe.id_permiso_pk !== Number(id)) return res.status(409).json({ msg: "El nombre del permiso ya está en uso" });
      data.nombre_permiso = nombre_permiso;
    }
    if (descripcion !== undefined) data.descripcion = descripcion;

    const actualizado = await prisma.permission.update({
      where: { id_permiso_pk: Number(id) },
      data
    });

    res.status(200).json({ msg: "Permiso actualizado correctamente", permiso: actualizado });
  } catch (error) {
    console.error("Error al actualizar permiso:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar permiso
export const eliminarPermiso = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si está asignado a roles o usuarios
    const asignadoRoles = await prisma.rolePermission.count({
      where: { id_permiso_fk: Number(id) }
    });

    const asignadoUsuarios = await prisma.userPermission.count({
      where: { id_permiso_fk: Number(id) }
    });

    if (asignadoRoles > 0 || asignadoUsuarios > 0) {
      return res.status(400).json({ msg: "No se puede eliminar permiso asignado a roles o usuarios" });
    }

    await prisma.permission.delete({
      where: { id_permiso_pk: Number(id) }
    });

    res.status(200).json({ msg: "Permiso eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar permiso:", error);
    res.status(500).json({ error: error.message });
  }
};