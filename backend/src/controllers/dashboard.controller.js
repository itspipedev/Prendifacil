import { prisma } from "../config/db.js";

export const obtenerResumenGeneral = async (req, res) => {
  try {
    // Validación de rol
    if (req.usuario.correo_usuario !== "admin@gmail.com") {
      return res.status(403).json({ msg: "Acceso denegado: solo admin" });
    }

    const [
      totalUsuarios,
      totalEmpenos,
      totalPrestamosActivos,
      montoTotalPrestado,
      totalIntereses
    ] = await Promise.all([
      prisma.usuario.count(),
      prisma.empeño.count(),
      prisma.prestamo.count({ where: { estado_prestamo: "activo" } }),
      prisma.prestamo.aggregate({
        _sum: { monto_prestamo: true },
      }),
      prisma.interes.aggregate({
        _sum: { valor_interes: true },
      }),
    ]);

    const resumen = {
      totalUsuarios,
      totalEmpenos,
      totalPrestamosActivos,
      montoTotalPrestado: montoTotalPrestado._sum.monto_prestamo || 0,
      totalInteresesGenerados: totalIntereses._sum.valor_interes || 0,
    };

    res.status(200).json(resumen);
  } catch (error) {
    console.error("Error al obtener resumen general:", error);
    res.status(500).json({ error: error.message });
  }
};
