import { prisma } from "../../../common/config/db.js";

// Registrar un nuevo pago
export const registrarPago = async (req, res) => {
  try {
    const { id_prestamo_fk, monto_pago, tipo_pago, metodo_pago, notas } = req.body;

    // Validaciones básicas
    if (!id_prestamo_fk || !monto_pago || !tipo_pago || !metodo_pago) {
      return res.status(400).json({ msg: "Faltan campos obligatorios" });
    }

    if (monto_pago <= 0) {
      return res.status(400).json({ msg: "El monto debe ser positivo" });
    }

    // Obtener préstamo con sus relaciones
    const prestamo = await prisma.prestamo.findUnique({
      where: { id_prestamo_pk: Number(id_prestamo_fk) },
      include: {
        empeño: true,
        pagos: true
      }
    });

    if (!prestamo) {
      return res.status(404).json({ msg: "Préstamo no encontrado" });
    }

    if (prestamo.estado === 'pagado') {
      return res.status(400).json({ msg: "Este préstamo ya está pagado" });
    }

    // Iniciar transacción
    const resultado = await prisma.$transaction(async (tx) => {
      // 1. Registrar el pago
      const nuevoPago = await tx.pago.create({
        data: {
          id_prestamo_fk: Number(id_prestamo_fk),
          monto_pago: parseFloat(monto_pago),
          tipo_pago, // 'interes', 'capital', 'total'
          metodo_pago,
          notas,
          fecha_pago: new Date()
        }
      });

      // 2. Lógica según tipo de pago
      if (tipo_pago === 'interes') {
        // Buscar intereses pendientes más antiguos
        const interesesPendientes = await tx.interes.findMany({
          where: {
            id_empeno_fk: prestamo.id_empeno_fk,
            estado: { in: ['generado', 'pendiente'] }
          },
          orderBy: { mes_interes: 'asc' }
        });

        let montoRestante = parseFloat(monto_pago);

        for (const interes of interesesPendientes) {
          if (montoRestante >= interes.valor_interes) {
            await tx.interes.update({
              where: { id_interes_pk: interes.id_interes_pk },
              data: { estado: 'pagado' }
            });
            montoRestante -= interes.valor_interes;
          } else {
            // Pago parcial de interés (opcional, por ahora asumimos pago completo de mes)
            // Si sobra dinero, queda como saldo a favor o se ignora por ahora
            break; 
          }
        }
      } else if (tipo_pago === 'capital' || tipo_pago === 'total') {
        // Reducir deuda
        let nuevoMonto = prestamo.monto_prestamo - parseFloat(monto_pago);
        
        if (nuevoMonto <= 0) {
          // Préstamo pagado totalmente
          nuevoMonto = 0;
          
          // Actualizar estado del préstamo
          await tx.prestamo.update({
            where: { id_prestamo_pk: prestamo.id_prestamo_pk },
            data: { 
              monto_prestamo: 0,
              estado: 'pagado',
              fecha_fin: new Date() // Fecha real de finalización
            }
          });

          // Actualizar estado del empeño a finalizado
          await tx.empeño.update({
            where: { id_empeno_pk: prestamo.id_empeno_fk },
            data: { estado: 'finalizado' }
          });

          // Liberar artículos (estado 'retirado' o 'disponible' según lógica de negocio)
          // Asumimos 'retirado' porque el cliente lo recuperó
          await tx.articulo.updateMany({
            where: { id_empeno_fk: prestamo.id_empeno_fk },
            data: { estado: 'retirado' }
          });

          // Marcar todos los intereses restantes como pagados o anulados
          await tx.interes.updateMany({
            where: { 
              id_empeno_fk: prestamo.id_empeno_fk,
              estado: { not: 'pagado' }
            },
            data: { estado: 'pagado' } // O eliminarlos
          });

        } else {
          // Pago parcial a capital
          await tx.prestamo.update({
            where: { id_prestamo_pk: prestamo.id_prestamo_pk },
            data: { monto_prestamo: nuevoMonto }
          });

          // Recalcular intereses futuros
          // 1. Obtener intereses futuros no pagados
          const interesesFuturos = await tx.interes.findMany({
            where: {
              id_empeno_fk: prestamo.id_empeno_fk,
              estado: 'generado',
              fecha_calculada: { gt: new Date() } // Solo futuros
            }
          });

          // 2. Actualizar valor de intereses futuros basado en nuevo capital
          const tasaInteres = prestamo.empeño.interes_mensual || 5; // Default 5%
          const nuevoValorInteres = nuevoMonto * (tasaInteres / 100);

          for (const interes of interesesFuturos) {
            await tx.interes.update({
              where: { id_interes_pk: interes.id_interes_pk },
              data: { valor_interes: nuevoValorInteres }
            });
          }
        }
      }

      return nuevoPago;
    });

    res.status(201).json({ msg: "Pago registrado exitosamente", pago: resultado });

  } catch (error) {
    console.error("Error al registrar pago:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener historial de pagos de un préstamo
export const obtenerPagosPorPrestamo = async (req, res) => {
  try {
    const { id } = req.params;

    const pagos = await prisma.pago.findMany({
      where: { id_prestamo_fk: Number(id) },
      orderBy: { fecha_pago: 'desc' }
    });

    res.json(pagos);
  } catch (error) {
    console.error("Error al obtener pagos:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los pagos (para el módulo de reportes/historial)
export const obtenerTodosLosPagos = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.fecha_pago = {
        gte: new Date(startDate),
        lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    }

    const pagos = await prisma.pago.findMany({
      where,
      include: {
        prestamo: {
          include: {
            empeño: {
              include: {
                usuario: true
              }
            }
          }
        }
      },
      orderBy: { fecha_pago: 'desc' }
    });

    res.json(pagos);
  } catch (error) {
    console.error("Error al obtener todos los pagos:", error);
    res.status(500).json({ error: error.message });
  }
};
