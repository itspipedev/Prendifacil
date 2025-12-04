import { prisma } from "../../../common/config/db.js";
import { subMonths, startOfMonth, endOfMonth } from "date-fns";

// Reporte general de préstamos por usuario
export const prestamosPorUsuario = async (req, res) => {
  try {
    const { id_usuario } = req.params;

    const usuario = await prisma.usuario.findUnique({
      where: { identificacion: id_usuario },
      include: {
        empeños: {
          include: {
            prestamos: true,
            intereses: true,
          },
        },
      },
    });

    if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" });

    const prestamos = usuario.empeños
      .flatMap((e) => e.prestamos)
      .filter((p) => p !== null);

    const totalPrestamos = prestamos.length;
    const totalPrestado = prestamos.reduce((acc, p) => acc + p.monto_prestamo, 0);
    const totalIntereses = usuario.empeños.reduce(
      (acc, e) => acc + e.intereses.reduce((a, i) => a + i.valor_interes, 0),
      0
    );

    res.json({
      usuario: usuario.nombre_usuario,
      totalPrestamos,
      totalPrestado,
      totalIntereses,
      prestamos,
    });
  } catch (error) {
    console.error("Error en prestamosPorUsuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Reporte de ganancias totales (intereses)
export const gananciasTotales = async (req, res) => {
  try {
    const intereses = await prisma.interes.aggregate({
      _sum: { valor_interes: true },
    });

    res.json({
      totalGanancias: Number(intereses._sum.valor_interes) || 0,
    });
  } catch (error) {
    console.error("Error en gananciasTotales:", error);
    res.status(500).json({ error: error.message });
  }
};

// Reporte mensual de préstamos e intereses (últimos 6 meses)
export const resumenMensual = async (req, res) => {
  try {
    const meses = [];
    const hoy = new Date();

    for (let i = 0; i < 6; i++) {
      const inicio = startOfMonth(subMonths(hoy, i));
      const fin = endOfMonth(subMonths(hoy, i));

      const prestamos = await prisma.prestamo.findMany({
        where: {
          empeño: {
            fecha_empeno: {
              gte: inicio,
              lte: fin,
            },
          },
        },
        include: {
          empeño: {
            include: { intereses: true }
          }
        },
      });

      const totalPrestamos = prestamos.length;
      const montoTotal = prestamos.reduce((acc, p) => acc + p.monto_prestamo, 0);
      const totalIntereses = prestamos.reduce(
        (acc, p) => acc + p.empeño.intereses.reduce((a, i) => a + i.valor_interes, 0),
        0
      );

      meses.push({
        mes: inicio.toLocaleString("es-ES", { month: "long" }),
        totalPrestamos,
        montoTotal,
        totalIntereses,
      });
    }

    res.json(meses.reverse()); // Orden cronológico
  } catch (error) {
    console.error("Error en resumenMensual:", error);
    res.status(500).json({ error: error.message });
  }
};

// Total de préstamos activos y su valor total
export const resumenPrestamosActivos = async (req, res) => {
  try {
    const prestamosActivos = await prisma.prestamo.findMany({
      where: {
        estado: 'pendiente' // Solo préstamos pendientes son considerados activos
      },
      include: {
        empeño: {
          include: {
            usuario: {
              select: { id_usuario_pk: true, nombre_usuario: true, identificacion: true }
            }
          }
        }
      }
    });

    const totalPrestamos = prestamosActivos.length;
    const valorTotal = prestamosActivos.reduce((sum, p) => sum + p.monto_prestamo, 0);

    res.json({
      total_prestamos_activos: totalPrestamos,
      valor_total: valorTotal,
      prestamos: prestamosActivos
    });
  } catch (error) {
    console.error("Error en resumenPrestamosActivos:", error);
    res.status(500).json({ error: error.message });
  }
};

// Ingresos por intereses mensuales
export const ingresosPorInteresesMensuales = async (req, res) => {
  try {
    const { year } = req.query;
    const currentYear = year || new Date().getFullYear();

    const intereses = await prisma.interes.groupBy({
      by: ['mes_interes'],
      where: {
        mes_interes: {
          startsWith: `${currentYear}-`
        }
      },
      _sum: {
        valor_interes: true
      },
      orderBy: {
        mes_interes: 'asc'
      }
    });

    const ingresosMensuales = intereses.map(item => ({
      mes: item.mes_interes,
      total_ingresos: Number(item._sum.valor_interes) || 0
    }));

    res.json({
      year: currentYear,
      ingresos_mensuales: ingresosMensuales
    });
  } catch (error) {
    console.error("Error en ingresosPorInteresesMensuales:", error);
    res.status(500).json({ error: error.message });
  }
};

// Cantidad de empeños por tipo de artículo
export const empenosPorTipoArticulo = async (req, res) => {
  try {
    const resultado = await prisma.$queryRaw`
      SELECT tipo_articulo, COUNT(DISTINCT id_empeno_fk) as cantidad_empenos
      FROM articulos
      WHERE id_empeno_fk IS NOT NULL
      GROUP BY tipo_articulo
      ORDER BY cantidad_empenos DESC
    `;

    res.json(resultado.map(item => ({ ...item, cantidad_empenos: Number(item.cantidad_empenos) })));
  } catch (error) {
    console.error("Error en empenosPorTipoArticulo:", error);
    res.status(500).json({ error: error.message });
  }
};

// Historial de empeños por usuario
export const historialEmpenosPorUsuario = async (req, res) => {
  try {
    const { identificacion } = req.params;

    const usuario = await prisma.usuario.findUnique({
      where: { identificacion: identificacion },
      include: {
        empeños: {
          include: {
            articulos: true,
            prestamos: true,
            intereses: true
          },
          orderBy: {
            fecha_empeno: 'desc'
          }
        }
      }
    });

    if (!usuario) {
      return res.status(404).json({ msg: "Usuario no encontrado" });
    }

    const historial = usuario.empeños.map(empeno => ({
      id_empeno: empeno.id_empeno_pk,
      fecha_empeno: empeno.fecha_empeno,
      valor_total: empeno.valor_total,
      estado: empeno.estado,
      articulos: empeno.articulos,
      prestamos: empeno.prestamos,
      intereses: empeno.intereses
    }));

    res.json({
      usuario: {
        id: usuario.id_usuario_pk,
        nombre: usuario.nombre_usuario,
        identificacion: usuario.identificacion
      },
      historial_empenos: historial
    });
  } catch (error) {
    console.error("Error en historialEmpenosPorUsuario:", error);
    res.status(500).json({ error: error.message });
  }
};

// Usuarios con empeños
export const usuariosConEmpenos = async (req, res) => {
  try {
    const usuarios = await prisma.usuario.findMany({
      select: {
        id_usuario_pk: true,
        nombre_usuario: true,
        identificacion: true,
        _count: {
          select: {
            empeños: true
          }
        }
      },
      orderBy: {
        nombre_usuario: 'asc'
      }
    });

    const usuariosFormateados = usuarios.map(usuario => ({
      id: usuario.id_usuario_pk,
      nombre: usuario.nombre_usuario,
      identificacion: usuario.identificacion,
      total_empenos: usuario._count.empeños
    }));

    res.json(usuariosFormateados);
  } catch (error) {
    console.error("Error en usuariosConEmpenos:", error);
    res.status(500).json({ error: error.message });
  }
};
