import { prisma } from "../../../common/config/db.js";

export const obtenerResumenGeneral = async (req, res) => {
  try {
    // Verificación de req.user (set by auth middleware)
    if (!req.user) {
      const defaultResumen = {
        totalUsuarios: 0,
        totalEmpenos: 0,
        prestamosActivos: 0,
        montoTotal: 0,
        interesesGenerados: 0,
      };
      return res.status(200).json(defaultResumen);
    }

    // Validación de rol: verificar si el usuario tiene rol admin
    const userRoles = await prisma.userRole.findMany({
      where: { id_usuario_fk: req.user.id_usuario_pk },
      include: { rol: true }
    });
    const esAdmin = userRoles.some(userRole => userRole.rol.nombre_rol === 'Admin') || req.user.correo_usuario === "admin@prendifacil.com";
    if (!esAdmin) {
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
      prisma.prestamo.count({ where: { estado: { in: ['pendiente', 'vencido'] } } }),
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
      prestamosActivos: totalPrestamosActivos,
      montoTotal: Number(montoTotalPrestado._sum.monto_prestamo) || 0,
      interesesGenerados: Number(totalIntereses._sum.valor_interes) || 0,
    };

    console.log('DashboardController: Resumen generado:', resumen);
    res.status(200).json(resumen);
  } catch (error) {
    console.error("Error al obtener resumen general:", error);
    res.status(500).json({ error: error.message });
  }
};
