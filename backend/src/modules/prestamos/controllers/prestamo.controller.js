import { prisma } from "../../../common/config/db.js";

// Crear préstamo para un empeño existente
export const crearPrestamo = async (req, res) => {
  try {
    const { id_empeno_fk, monto_prestamo, interes_mensual, meses } = req.body;

    // Validaciones
    if (!id_empeno_fk || !monto_prestamo || !interes_mensual || !meses) {
      return res.status(400).json({ msg: "Campos requeridos: id_empeno_fk, monto_prestamo, interes_mensual, meses" });
    }

    if (monto_prestamo <= 0 || interes_mensual <= 0 || meses <= 0) {
      return res.status(400).json({ msg: "Valores deben ser positivos" });
    }

    // Verificar si el empeño existe
    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id_empeno_fk) },
    });
    if (!empeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    // Ahora un empeño puede tener múltiples préstamos

    // Calcular fecha_fin
    const fechaInicio = new Date();
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMonth(fechaFin.getMonth() + meses);

    const nuevoPrestamo = await prisma.prestamo.create({
      data: {
        id_empeno_fk: Number(id_empeno_fk),
        monto_prestamo: parseFloat(monto_prestamo),
        interes_mensual: parseFloat(interes_mensual),
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        estado: "pendiente"
      },
    });

    // Generar intereses mensuales automáticamente
    const intereses = [];
    for (let i = 1; i <= meses; i++) {
      const mesInteres = new Date(fechaInicio);
      mesInteres.setMonth(mesInteres.getMonth() + i);
      const mesString = mesInteres.toISOString().slice(0, 7); // YYYY-MM

      intereses.push({
        id_empeno_fk: Number(id_empeno_fk),
        mes_interes: mesString,
        valor_interes: parseFloat(monto_prestamo) * (empeno.interes_mensual / 100),
        estado: "generado"
      });
    }

    await prisma.interes.createMany({
      data: intereses
    });

    res.status(201).json({ msg: "Préstamo creado exitosamente", nuevoPrestamo });
  } catch (error) {
    console.error("Error al crear préstamo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Listar todos los préstamos
export const listarPrestamos = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.fecha_inicio = {
        gte: new Date(startDate),
        lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    }

    const prestamos = await prisma.prestamo.findMany({
      where,
      include: {
        empeño: {
          include: {
            usuario: {
              select: { id_usuario_pk: true, nombre_usuario: true, correo_usuario: true },
            },
          },
        },
      },
      orderBy: {
        fecha_inicio: 'desc'
      }
    });

    res.json(prestamos);
  } catch (error) {
    console.error("Error al listar préstamos:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener préstamo por ID
export const obtenerPrestamoPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const prestamo = await prisma.prestamo.findUnique({
      where: { id_prestamo_pk: Number(id) },
      include: {
        empeño: {
          include: {
            usuario: true,
            articulos: true,
          },
        },
      },
    });

    if (!prestamo) return res.status(404).json({ msg: "Préstamo no encontrado" });

    res.json(prestamo);
  } catch (error) {
    console.error("Error al obtener préstamo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar estado o monto
export const actualizarPrestamo = async (req, res) => {
  try {
    const { id } = req.params;
    const { monto_prestamo, interes_mensual, estado } = req.body;

    const data = {};
    if (monto_prestamo !== undefined) data.monto_prestamo = parseFloat(monto_prestamo);
    if (interes_mensual !== undefined) data.interes_mensual = parseFloat(interes_mensual);
    if (estado) data.estado = estado;

    const actualizado = await prisma.prestamo.update({
      where: { id_prestamo_pk: Number(id) },
      data,
      include: {
        empeño: {
          include: {
            usuario: {
              select: { id_usuario_pk: true, nombre_usuario: true, correo_usuario: true }
            }
          }
        }
      }
    });

    res.json({ msg: "Préstamo actualizado correctamente", actualizado });
  } catch (error) {
    console.error("Error al actualizar préstamo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar préstamo
export const eliminarPrestamo = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener el préstamo para saber el id_empeno_fk
    const prestamo = await prisma.prestamo.findUnique({
      where: { id_prestamo_pk: Number(id) }
    });
    if (!prestamo) return res.status(404).json({ msg: "Préstamo no encontrado" });

    await prisma.interes.deleteMany({ where: { id_empeno_fk: prestamo.id_empeno_fk } });
    await prisma.prestamo.delete({ where: { id_prestamo_pk: Number(id) } });

    res.json({ msg: "Préstamo eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar préstamo:", error);
    res.status(500).json({ error: error.message });
  }
};
