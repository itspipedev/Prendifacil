import { prisma } from "../../../common/config/db.js";

// Registrar un nuevo interés mensual
export const registrarInteres = async (req, res) => {
  try {
    const { id_empeno_fk, mes_interes, valor_interes, estado } = req.body;

    // Validaciones
    if (!id_empeno_fk || !mes_interes || !valor_interes) {
      return res.status(400).json({ msg: "Campos requeridos: id_empeno_fk, mes_interes, valor_interes" });
    }

    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id_empeno_fk) },
    });
    if (!empeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    const nuevo = await prisma.interes.create({
      data: {
        id_empeno_fk: Number(id_empeno_fk),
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

// Listar intereses por empeño
export const listarInteresesPorEmpeño = async (req, res) => {
  try {
    const { id_empeno_fk } = req.params;

    const intereses = await prisma.interes.findMany({
      where: { id_empeno_fk: Number(id_empeno_fk) },
      orderBy: { fecha_calculada: "asc" },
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
        empeño: {
          id_usuario_fk: Number(id_usuario)
        }
      },
      include: {
        empeño: {
          select: { id_empeno_pk: true, valor_total: true }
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

// Listar intereses (con filtros opcionales de mes, cliente, estado)
export const listarIntereses = async (req, res) => {
  try {
    const { page = 1, limit = 10, q = '', cliente = '', estado = '', mes = '' } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Construir where clause
    const where = {};

    if (mes) {
      where.mes_interes = mes;
    }

    const { startDate, endDate } = req.query;
    if (startDate && endDate) {
      where.fecha_calculada = {
        gte: new Date(startDate),
        lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    }

    if (estado) {
      where.estado = estado;
    }

    if (q || cliente) {
      where.empeño = {
        usuario: {}
      };

      if (q) {
        where.empeño.usuario.OR = [
          { nombre_usuario: { contains: q } }, // Removed mode: 'insensitive' for compatibility if needed, or keep it if SQLite/Postgres
          { identificacion: { contains: q } }
        ];
      }

      if (cliente) {
        where.empeño.usuario.identificacion = { contains: cliente };
      }
    }

    const [intereses, totalCount] = await Promise.all([
      prisma.interes.findMany({
        where,
        include: {
          empeño: {
            include: {
              usuario: {
                select: { id_usuario_pk: true, nombre_usuario: true, identificacion: true }
              }
            }
          }
        },
        orderBy: { fecha_calculada: "desc" }, // Default sort by newest
        skip,
        take: limitNum
      }),
      prisma.interes.count({ where })
    ]);

    const total = intereses.reduce((sum, i) => sum + i.valor_interes, 0);
    const pages = Math.ceil(totalCount / limitNum);

    res.json({
      intereses,
      total_intereses: total,
      cantidad_intereses: intereses.length,
      pagination: {
        page: pageNum,
        limit: limitNum,
        pages,
        total: totalCount
      }
    });
  } catch (error) {
    console.error("Error al listar intereses:", error);
    res.status(500).json({ error: error.message });
  }
};

// Historial de intereses por mes (Mantenido por compatibilidad, pero redirige a lógica similar si se quisiera refactorizar)
export const historialInteresesPorMes = async (req, res) => {
  // ... existing logic ...
  try {
    const { mes } = req.params; // Formato: YYYY-MM
    const { page = 1, limit = 10, q = '', cliente = '', estado = '' } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Construir where clause
    const where = { mes_interes: mes };

    if (estado) {
      where.estado = estado;
    }

    if (q || cliente) {
      where.empeño = {
        usuario: {}
      };

      if (q) {
        where.empeño.usuario.OR = [
          { nombre_usuario: { contains: q } },
          { identificacion: { contains: q } }
        ];
      }

      if (cliente) {
        where.empeño.usuario.identificacion = { contains: cliente };
      }
    }

    const [intereses, totalCount] = await Promise.all([
      prisma.interes.findMany({
        where,
        include: {
          empeño: {
            include: {
              usuario: {
                select: { id_usuario_pk: true, nombre_usuario: true, identificacion: true }
              }
            }
          }
        },
        orderBy: { fecha_calculada: "asc" },
        skip,
        take: limitNum
      }),
      prisma.interes.count({ where })
    ]);

    const total = intereses.reduce((sum, i) => sum + i.valor_interes, 0);
    const pages = Math.ceil(totalCount / limitNum);

    res.json({
      mes,
      intereses,
      total_intereses: total,
      cantidad_intereses: intereses.length,
      pagination: {
        page: pageNum,
        limit: limitNum,
        pages,
        total: totalCount
      }
    });
  } catch (error) {
    console.error("Error al obtener historial por mes:", error);
    res.status(500).json({ error: error.message });
  }
};

// Calcular y registrar intereses automáticamente para un mes
export const calcularInteresesAutomatico = async (req, res) => {
  try {
    const { mes } = req.body; // Formato: YYYY-MM

    if (!mes) {
      return res.status(400).json({ msg: "Mes requerido en formato YYYY-MM" });
    }

    // Obtener empeños activos (pendiente o vencido) con préstamos
    const empeñosActivos = await prisma.empeño.findMany({
      where: {
        estado: {
          in: ['activo']
        },
        prestamo: {
          estado: {
            in: ['pendiente', 'vencido']
          }
        }
      },
      include: {
        prestamos: true
      }
    });

    const interesesCreados = [];
    const errores = [];

    for (const empeño of empeñosActivos) {
      try {
        // Verificar si ya existe interés para este empeño y mes
        const interesExistente = await prisma.interes.findFirst({
          where: {
            id_empeno_fk: empeño.id_empeno_pk,
            mes_interes: mes
          }
        });

        if (interesExistente) {
          continue; // Ya existe, saltar
        }

        // Calcular valor del interés: valor_total * (interes_mensual / 100)
        const valorInteres = empeño.valor_total * (empeño.prestamo.interes_mensual / 100);

        const nuevoInteres = await prisma.interes.create({
          data: {
            id_empeno_fk: empeño.id_empeno_pk,
            mes_interes: mes,
            valor_interes: parseFloat(valorInteres.toFixed(2)),
            estado: 'generado'
          }
        });

        interesesCreados.push(nuevoInteres);
      } catch (error) {
        errores.push({ empeño: empeño.id_empeno_pk, error: error.message });
      }
    }

    res.json({
      msg: `Intereses calculados para ${mes}`,
      creados: interesesCreados.length,
      errores: errores.length,
      intereses: interesesCreados,
      errores_detalle: errores
    });
  } catch (error) {
    console.error("Error al calcular intereses automáticamente:", error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener interés por ID
export const obtenerInteresPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const interes = await prisma.interes.findUnique({
      where: { id_interes_pk: Number(id) },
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

    if (!interes) {
      return res.status(404).json({ msg: "Interés no encontrado" });
    }

    res.json(interes);
  } catch (error) {
    console.error("Error al obtener interés:", error);
    res.status(500).json({ error: error.message });
  }
};

// Actualizar interés completo
export const actualizarInteres = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_empeno_fk, mes_interes, valor_interes, estado } = req.body;

    // Validaciones
    if (!id_empeno_fk || !mes_interes || !valor_interes) {
      return res.status(400).json({ msg: "Campos requeridos: id_empeno_fk, mes_interes, valor_interes" });
    }

    if (estado && !['generado', 'pendiente', 'pagado'].includes(estado)) {
      return res.status(400).json({ msg: "Estado inválido" });
    }

    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id_empeno_fk) },
    });
    if (!empeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    const actualizado = await prisma.interes.update({
      where: { id_interes_pk: Number(id) },
      data: {
        id_empeno_fk: Number(id_empeno_fk),
        mes_interes,
        valor_interes: parseFloat(valor_interes),
        estado: estado || undefined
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

    res.json({ msg: "Interés actualizado correctamente", actualizado });
  } catch (error) {
    console.error("Error al actualizar interés:", error);
    if (error.code === 'P2025') {
      return res.status(404).json({ msg: "Interés no encontrado" });
    }
    res.status(500).json({ error: error.message });
  }
};

// Eliminar interés
export const eliminarInteres = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.interes.delete({
      where: { id_interes_pk: Number(id) }
    });

    res.json({ msg: "Interés eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar interés:", error);
    if (error.code === 'P2025') {
      return res.status(404).json({ msg: "Interés no encontrado" });
    }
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
