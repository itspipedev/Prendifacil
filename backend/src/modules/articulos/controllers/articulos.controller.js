import { prisma } from "../../../common/config/db.js";

// Listar artículos con filtros
export const listarArticulos = async (req, res) => {
  try {
    const { tipo, estado, id_empeno, page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;

    const where = {};
    if (tipo) where.tipo_articulo = { contains: tipo };
    if (estado) where.estado = estado;
    if (id_empeno) where.id_empeno_fk = Number(id_empeno);

    const articulos = await prisma.articulo.findMany({
      where,
      include: {
        empeño: {
          include: {
            usuario: {
              select: {
                id_usuario_pk: true,
                nombre_usuario: true,
                identificacion: true
              }
            }
          }
        }
      },
      skip,
      take: parseInt(limit),
      orderBy: { fecha_actualizacion: "desc" }
    });

    const total = await prisma.articulo.count({ where });

    res.status(200).json({
      articulos,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Error al listar artículos:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener artículo por ID
export const obtenerArticuloPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const articulo = await prisma.articulo.findUnique({
      where: { id_articulo_pk: Number(id) },
      include: {
        empeño: {
          include: {
            usuario: true,
            prestamos: true
          }
        }
      }
    });

    if (!articulo) {
      return res.status(404).json({ msg: "Artículo no encontrado" });
    }

    res.status(200).json(articulo);
  } catch (error) {
    console.error("Error al obtener artículo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Crear artículo
export const crearArticulo = async (req, res) => {
  try {
    const { nombre_articulo, tipo_articulo, valor_estimado, estado, id_empeno_fk } = req.body;
    const imagen_url = req.file ? `/uploads/${req.file.filename}` : null;

    // Validaciones
    if (!nombre_articulo || !tipo_articulo || !valor_estimado) {
      return res.status(400).json({ msg: "Campos requeridos: nombre, tipo, valor estimado" });
    }

    if (parseFloat(valor_estimado) <= 0) {
      return res.status(400).json({ msg: "El valor estimado debe ser mayor a 0" });
    }

    // Si se asocia a empeño, verificar que existe
    if (id_empeno_fk) {
      const empeño = await prisma.empeño.findUnique({
        where: { id_empeno_pk: Number(id_empeno_fk) }
      });
      if (!empeño) {
        return res.status(404).json({ msg: "Empeño no encontrado" });
      }
    }

    const nuevoArticulo = await prisma.articulo.create({
      data: {
        nombre_articulo,
        tipo_articulo,
        valor_estimado: parseFloat(valor_estimado),
        estado: estado || "empeñado",
        imagen_url,
        id_empeno_fk: id_empeno_fk ? Number(id_empeno_fk) : null
      }
    });

    res.status(201).json({ msg: "Artículo creado correctamente", articulo: nuevoArticulo });
  } catch (error) {
    console.error("Error al crear artículo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar artículo
export const actualizarArticulo = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_articulo, tipo_articulo, valor_estimado, estado, id_empeno_fk } = req.body;
    const imagen_url = req.file ? `/uploads/${req.file.filename}` : undefined;

    const data = {};

    if (nombre_articulo) data.nombre_articulo = nombre_articulo;
    if (tipo_articulo) data.tipo_articulo = tipo_articulo;
    if (valor_estimado) {
      if (parseFloat(valor_estimado) <= 0) return res.status(400).json({ msg: "El valor estimado debe ser mayor a 0" });
      data.valor_estimado = parseFloat(valor_estimado);
    }
    if (estado) data.estado = estado;
    if (imagen_url) data.imagen_url = imagen_url;
    if (id_empeno_fk !== undefined) {
      if (id_empeno_fk) {
        const empeño = await prisma.empeño.findUnique({
          where: { id_empeno_pk: Number(id_empeno_fk) }
        });
        if (!empeño) return res.status(404).json({ msg: "Empeño no encontrado" });
      }
      data.id_empeno_fk = id_empeno_fk ? Number(id_empeno_fk) : null;
    }

    const actualizado = await prisma.articulo.update({
      where: { id_articulo_pk: Number(id) },
      data
    });

    res.status(200).json({ msg: "Artículo actualizado correctamente", articulo: actualizado });
  } catch (error) {
    console.error("Error al actualizar artículo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar artículo
export const eliminarArticulo = async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si está asociado a un empeño activo
    const articulo = await prisma.articulo.findUnique({
      where: { id_articulo_pk: Number(id) },
      include: { empeño: true }
    });

    if (articulo?.empeño?.estado === "activo") {
      return res.status(400).json({ msg: "No se puede eliminar artículo de empeño activo" });
    }

    await prisma.articulo.delete({
      where: { id_articulo_pk: Number(id) }
    });

    res.status(200).json({ msg: "Artículo eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar artículo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener artículos por tipo
export const obtenerArticulosPorTipo = async (req, res) => {
  try {
    const articulos = await prisma.articulo.groupBy({
      by: ['tipo_articulo'],
      _count: {
        id_articulo_pk: true
      },
      orderBy: {
        _count: {
          id_articulo_pk: 'desc'
        }
      }
    });

    res.status(200).json(articulos.map(item => ({
      tipo: item.tipo_articulo,
      cantidad: item._count.id_articulo_pk
    })));
  } catch (error) {
    console.error("Error al obtener artículos por tipo:", error);
    res.status(500).json({ error: error.message });
  }
};