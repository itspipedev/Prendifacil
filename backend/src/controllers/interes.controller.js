import { prisma } from "../config/db.js";

// Registrar un nuevo interés mensual
export const registrarInteres = async (req, res) => {
  try {
    const { id_prestamo_fk, mes_interes, valor_interes, estado } = req.body;

    // Validaciones
    if (!id_prestamo_fk || !mes_interes || !valor_interes) {
      return res.status(400).json({ msg: "Campos requeridos: id_prestamo_fk, mes_interes, valor_interes" });
    }

    const prestamo = await prisma.prestamo.findUnique({
      where: { id_prestamo_pk: Number(id_prestamo_fk) },
    });
    if (!prestamo) return res.status(404).json({ msg: "Préstamo no encontrado" });

    const nuevo = await prisma.interes.create({
      data: {
        id_prestamo_fk: Number(id_prestamo_fk),
        mes_interes,
        valor_interes: parseFloat(valor_interes),
        estado: estado || "generado"
      },
    });

    res.status(201).json({ msg: "Interés registrado correctamente", nuevo });
  } catch (error) {
    console.error("Error al registrar interés:", error);
    res.status(500).json({ error: error.message });
  }
};

// Listar intereses por préstamo
export const listarInteresesPorPrestamo = async (req, res) => {
  try {
    const { id_prestamo_fk } = req.params;

    const intereses = await prisma.interes.findMany({
      where: { id_prestamo_fk: Number(id_prestamo_fk) },
      orderBy: { fecha_calculada: "asc" },
      include: {
        prestamo: {
          include: {
            empeño: {
              include: {
                usuario: {
                  select: { id_usuario_pk: true, nombre_usuario: true, identificacion: true }
                }
              }
            }
          }
        }
      }
    });

    res.json(intereses);
  } catch (error) {
    console.error("Error al listar intereses:", error);
    res.status(500).json({ error: error.message });
  }
};

// Historial de intereses por cliente (usuario)
export const historialInteresesPorCliente = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const intereses = await prisma.interes.findMany({
      where: {
        prestamo: {
          empeño: {
            id_usuario_fk: Number(id_usuario)
          }
        }
      },
      include: {
        prestamo: {
          include: {
            empeño: {
              select: { id_empeno_pk: true, valor_total: true }
            }
          }
        }
      },
      orderBy: { fecha_calculada: "desc" }
    });

    res.json(intereses);
  } catch (error) {
    console.error("Error al obtener historial por cliente:", error);
    res.status(500).json({ error: error.message });
  }
};

// Historial de intereses por mes
export const historialInteresesPorMes = async (req, res) => {
  try {
    const { mes } = req.params; // Formato: YYYY-MM

    const intereses = await prisma.interes.findMany({
      where: { mes_interes: mes },
      include: {
        prestamo: {
          include: {
            empeño: {
              include: {
                usuario: {
                  select: { id_usuario_pk: true, nombre_usuario: true, identificacion: true }
                }
              }
            }
          }
        }
      },
      orderBy: { fecha_calculada: "asc" }
    });

    const total = intereses.reduce((sum, i) => sum + i.valor_interes, 0);

    res.json({
      mes,
      intereses,
      total_intereses: total,
      cantidad_intereses: intereses.length
    });
  } catch (error) {
    console.error("Error al obtener historial por mes:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar estado de interés
export const actualizarEstadoInteres = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!estado || !['generado', 'pendiente', 'pagado'].includes(estado)) {
      return res.status(400).json({ msg: "Estado inválido" });
    }

    const actualizado = await prisma.interes.update({
      where: { id_interes_pk: Number(id) },
      data: { estado }
    });

    res.json({ msg: "Estado de interés actualizado", actualizado });
  } catch (error) {
    console.error("Error al actualizar estado de interés:", error);
    res.status(500).json({ error: error.message });
  }
};
