import { prisma } from "../config/db.js";

// Crear un empeño con sus artículos
export const crearEmpeno = async (req, res) => {
  try {
    const { id_usuario_fk, articulos } = req.body;

    // Validar que exista el usuario
    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario_pk: Number(id_usuario_fk) },
    });
    if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" });

    // Calcular valor total automáticamente sumando los valores estimados de los artículos
    const valor_total = articulos.reduce((total, articulo) => total + parseFloat(articulo.valor_estimado), 0);

    // Crear el empeño
    const nuevoEmpeno = await prisma.empeño.create({
      data: {
        id_usuario_fk: Number(id_usuario_fk),
        valor_total,
        estado: "activo",
        articulos: {
          create: articulos.map((a) => ({
            nombre_articulo: a.nombre_articulo,
            tipo_articulo: a.tipo_articulo,
            valor_estimado: a.valor_estimado,
            estado: "empeñado"
          })),
        },
      },
      include: {
        articulos: true,
        usuario: {
          select: {
            id_usuario_pk: true,
            nombre_usuario: true,
            correo_usuario: true
          }
        }
      },
    });

    res.status(201).json({ msg: "Empeño creado exitosamente", nuevoEmpeno });
  } catch (error) {
    console.error("Error al crear empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Listar todos los empeños
export const listarEmpenos = async (req, res) => {
  try {
    const empenos = await prisma.empeño.findMany({
      include: {
        usuario: {
          select: {
            id_usuario_pk: true,
            nombre_usuario: true,
            correo_usuario: true,
          },
        },
        articulos: true,
        prestamo: true,
      },
    });
    res.json(empenos);
  } catch (error) {
    console.error("Error al listar empeños:", error);
    res.status(500).json({ error: error.message });
  }
};

// Listar empeños disponibles (sin préstamo activo)
export const listarEmpenosDisponibles = async (req, res) => {
  try {
    const empenos = await prisma.empeño.findMany({
      where: {
        prestamo: null, // Solo empeños sin préstamo
        estado: 'activo'
      },
      include: {
        usuario: {
          select: {
            id_usuario_pk: true,
            nombre_usuario: true,
            correo_usuario: true,
          },
        },
        articulos: true,
      },
    });
    res.json(empenos);
  } catch (error) {
    console.error("Error al listar empeños disponibles:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener un empeño por ID
export const obtenerEmpenoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id) },
      include: {
        usuario: {
          select: {
            id_usuario_pk: true,
            nombre_usuario: true,
            correo_usuario: true,
          },
        },
        articulos: true,
        prestamo: true,
      },
    });

    if (!empeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    res.json(empeno);
  } catch (error) {
    console.error("Error al obtener empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar valor o estado del empeño
export const actualizarEmpeno = async (req, res) => {
  try {
    const { id } = req.params;
    const { valor_total, estado } = req.body;

    const data = {};
    if (valor_total !== undefined) data.valor_total = valor_total;
    if (estado) data.estado = estado;

    const actualizado = await prisma.empeño.update({
      where: { id_empeno_pk: Number(id) },
      data,
      include: {
        articulos: true,
        usuario: {
          select: {
            id_usuario_pk: true,
            nombre_usuario: true,
            correo_usuario: true
          }
        },
        prestamo: true
      }
    });

    res.json({ msg: "Empeño actualizado correctamente", actualizado });
  } catch (error) {
    console.error("Error al actualizar empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un empeño
export const eliminarEmpeno = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.articulo.deleteMany({ where: { id_empeno_fk: Number(id) } });
    await prisma.prestamo.deleteMany({ where: { id_empeno_fk: Number(id) } });
    await prisma.empeño.delete({ where: { id_empeno_pk: Number(id) } });

    res.json({ msg: "Empeño eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar empeño:", error);
    res.status(500).json({ error: error.message });
  }
};
