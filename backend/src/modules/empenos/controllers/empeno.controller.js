import { prisma } from "../../../common/config/db.js";

// Crear un empeño con sus artículos (sin préstamo automático)
export const crearEmpeno = async (req, res) => {
  try {
    const { id_usuario_fk, articulos, meses_duracion = 6 } = req.body;

    // Validar que exista el usuario
    const usuario = await prisma.usuario.findUnique({
      where: { id_usuario_pk: Number(id_usuario_fk) },
    });
    if (!usuario) return res.status(404).json({ msg: "Usuario no encontrado" });

    // Validar que haya artículos
    if (!articulos || articulos.length === 0) {
      return res.status(400).json({ msg: "Debe proporcionar al menos un artículo" });
    }

    // Calcular avalúo total de los artículos
    const totalAvaluo = articulos.reduce((sum, art) => {
      const valorEstimado = parseFloat(art.valor_estimado || 0);
      return sum + valorEstimado;
    }, 0);

    if (totalAvaluo <= 0) {
      return res.status(400).json({ msg: "Los artículos deben tener un valor estimado (avalúo) mayor a cero" });
    }

    // Separar artículos existentes y nuevos
    const existingIds = articulos.filter(a => a.id_articulo_pk && a.id_articulo_pk !== '').map(a => a.id_articulo_pk);
    const newArticulos = articulos.filter(a => !a.id_articulo_pk || a.id_articulo_pk === '');

    // Obtener artículos existentes y validar
    let existingArticulos = [];
    if (existingIds.length > 0) {
      existingArticulos = await prisma.articulo.findMany({
        where: { id_articulo_pk: { in: existingIds } }
      });

      // Verificar que todos los artículos existen
      if (existingArticulos.length !== existingIds.length) {
        return res.status(404).json({ msg: "Uno o más artículos existentes no encontrados" });
      }

      // Validar que no estén ya empeñados
      const empeñados = existingArticulos.filter(a => a.estado === "empeñado");
      if (empeñados.length > 0) {
        return res.status(400).json({ msg: "Uno o más artículos ya están empeñados" });
      }
    }

    // Crear el empeño (sin préstamo)
    const nuevoEmpeno = await prisma.empeño.create({
      data: {
        id_usuario_fk: Number(id_usuario_fk),
        valor_total: totalAvaluo, // Avalúo total de los artículos
        estado: "activo",
        articulos: {
          create: newArticulos.map((a) => ({
            nombre_articulo: a.nombre_articulo,
            tipo_articulo: a.tipo_articulo,
            valor_estimado: parseFloat(a.valor_estimado || 0),
            estado: "empeñado"
          })),
          connect: existingIds.map(id => ({ id_articulo_pk: id }))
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
        },
        prestamos: true
      },
    });

    // Actualizar estado de artículos existentes conectados
    if (existingIds.length > 0) {
      await prisma.articulo.updateMany({
        where: { id_articulo_pk: { in: existingIds } },
        data: { estado: "empeñado" }
      });
    }

    res.status(201).json({ 
      msg: "Empeño creado exitosamente", 
      empeno: nuevoEmpeno,
      avaluo_total: totalAvaluo,
      monto_disponible: totalAvaluo // Todo el avalúo está disponible para préstamos
    });
  } catch (error) {
    console.error("Error al crear empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Listar todos los empeños
export const listarEmpenos = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const where = {};

    if (startDate && endDate) {
      where.fecha_empeno = {
        gte: new Date(startDate),
        lte: new Date(new Date(endDate).setHours(23, 59, 59, 999))
      };
    }

    const empenos = await prisma.empeño.findMany({
      where,
      include: {
        usuario: {
          select: {
            id_usuario_pk: true,
            nombre_usuario: true,
            correo_usuario: true,
          },
        },
        articulos: true,
        prestamos: true,
        intereses: true,
      },
      orderBy: {
        fecha_empeno: 'desc'
      }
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
        prestamos: {
          none: {} // Solo empeños sin préstamos
        },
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
        prestamos: {
          include: {
            pagos: true
          }
        },
        intereses: true,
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
    const { valor_total, estado, articulos, meses_duracion, tasa_interes_mensual } = req.body;

    // Obtener el empeño actual
    const currentEmpeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id) },
      include: { articulos: true }
    });
    if (!currentEmpeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    const data = {};
    if (estado) data.estado = estado;

    if (articulos) {
      // Desconectar artículos actuales
      const currentArticuloIds = currentEmpeno.articulos.map(a => a.id_articulo_pk);
      if (currentArticuloIds.length > 0) {
        await prisma.articulo.updateMany({
          where: { id_articulo_pk: { in: currentArticuloIds } },
          data: { id_empeno_fk: null, estado: "disponible" }
        });
      }

      // Separar artículos existentes y nuevos
      const existingIds = articulos.filter(a => a.id_articulo_pk && a.id_articulo_pk !== '').map(a => a.id_articulo_pk);
      const newArticulos = articulos.filter(a => !a.id_articulo_pk || a.id_articulo_pk === '');

      // Obtener artículos existentes y validar
      let existingArticulos = [];
      if (existingIds.length > 0) {
        existingArticulos = await prisma.articulo.findMany({
          where: { id_articulo_pk: { in: existingIds } }
        });

        // Verificar que todos los artículos existen
        if (existingArticulos.length !== existingIds.length) {
          return res.status(404).json({ msg: "Uno o más artículos existentes no encontrados" });
        }

        // Validar que no estén ya empeñados
        const empeñados = existingArticulos.filter(a => a.estado === "empeñado");
        if (empeñados.length > 0) {
          return res.status(400).json({ msg: "Uno o más artículos ya están empeñados" });
        }
      }

      // Calcular valor total
      const calculatedValorTotal = newArticulos.reduce((total, articulo) => total + parseFloat(articulo.valor_estimado), 0) +
                                   existingArticulos.reduce((total, articulo) => total + articulo.valor_estimado, 0);
      data.valor_total = calculatedValorTotal;

      // Actualizar artículos
      data.articulos = {
        create: newArticulos.map((a) => ({
          nombre_articulo: a.nombre_articulo,
          tipo_articulo: a.tipo_articulo,
          valor_estimado: parseFloat(a.valor_estimado),
          estado: "empeñado"
        })),
        connect: existingIds.map(id => ({ id_articulo_pk: id }))
      };
    } else {
      // Si no se proporcionan artículos, usar valor_total si se proporciona
      if (valor_total !== undefined) data.valor_total = valor_total;
    }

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
        prestamos: true
      }
    });

    // Actualizar estado de artículos existentes conectados
    if (articulos) {
      const existingIds = articulos.filter(a => a.id_articulo_pk).map(a => a.id_articulo_pk);
      if (existingIds.length > 0) {
        await prisma.articulo.updateMany({
          where: { id_articulo_pk: { in: existingIds } },
          data: { estado: "empeñado" }
        });
      }
    }

    // Nota: Lógica para actualizar préstamos removida ya que ahora un empeño puede tener múltiples préstamos
    // Si se necesita actualizar préstamos específicos, hacerlo desde el controlador de préstamos

    res.json({ msg: "Empeño actualizado correctamente", actualizado });
  } catch (error) {
    console.error("Error al actualizar empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Agregar un préstamo a un empeño existente
export const agregarPrestamoAEmpeño = async (req, res) => {
  try {
    const { id } = req.params; // id del empeño
    const { monto_prestamo, meses } = req.body;

    // Validaciones
    if (!monto_prestamo || !meses) {
      return res.status(400).json({ msg: "Campos requeridos: monto_prestamo, meses" });
    }

    if (monto_prestamo <= 0 || meses <= 0) {
      return res.status(400).json({ msg: "Valores deben ser positivos" });
    }

    // Verificar que el empeño existe y obtener artículos y préstamos
    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id) },
      include: {
        articulos: true,
        prestamos: true
      }
    });
    if (!empeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    // Calcular avalúo total de los artículos
    const totalAvaluo = empeno.articulos.reduce((sum, art) => sum + art.valor_estimado, 0);

    if (totalAvaluo <= 0) {
      return res.status(400).json({ msg: "El empeño no tiene artículos con avalúo válido" });
    }

    // Calcular total de préstamos existentes activos
    const totalPrestamosActivos = empeno.prestamos
      .filter(p => p.estado === 'pendiente')
      .reduce((sum, p) => sum + p.monto_prestamo, 0);

    // Calcular capacidad disponible
    const capacidadDisponible = totalAvaluo - totalPrestamosActivos;

    // Validar que el nuevo préstamo no exceda la capacidad disponible
    const montoSolicitado = parseFloat(monto_prestamo);
    if (montoSolicitado > capacidadDisponible) {
      return res.status(400).json({ 
        msg: `El monto del préstamo ($${montoSolicitado.toLocaleString()}) excede la capacidad disponible ($${capacidadDisponible.toLocaleString()}). Avalúo total: $${totalAvaluo.toLocaleString()}, Préstamos activos: $${totalPrestamosActivos.toLocaleString()}` 
      });
    }

    // Calcular fecha_fin
    const fechaInicio = new Date();
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMonth(fechaFin.getMonth() + meses);

    const nuevoPrestamo = await prisma.prestamo.create({
      data: {
        id_empeno_fk: Number(id),
        monto_prestamo: montoSolicitado,
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        estado: "pendiente"
      },
    });

    // Generar intereses mensuales automáticamente usando la tasa del empeño
    const intereses = [];
    for (let i = 1; i <= meses; i++) {
      const mesInteres = new Date(fechaInicio);
      mesInteres.setMonth(mesInteres.getMonth() + i);
      const mesString = mesInteres.toISOString().slice(0, 7); // YYYY-MM

      intereses.push({
        id_empeno_fk: Number(id),
        mes_interes: mesString,
        valor_interes: montoSolicitado * (empeno.interes_mensual / 100),
        estado: "generado"
      });
    }

    await prisma.interes.createMany({
      data: intereses
    });

    res.status(201).json({ 
      msg: "Préstamo agregado al empeño exitosamente", 
      nuevoPrestamo,
      capacidadRestante: capacidadDisponible - montoSolicitado
    });
  } catch (error) {
    console.error("Error al agregar préstamo al empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Agregar un artículo a un empeño existente
export const agregarArticuloAEmpeño = async (req, res) => {
  try {
    const { id } = req.params; // id del empeño
    const { nombre_articulo, tipo_articulo, valor_estimado } = req.body;

    // Validaciones
    if (!nombre_articulo || !tipo_articulo || !valor_estimado) {
      return res.status(400).json({ msg: "Campos requeridos: nombre_articulo, tipo_articulo, valor_estimado" });
    }

    if (valor_estimado <= 0) {
      return res.status(400).json({ msg: "El valor estimado debe ser positivo" });
    }

    // Verificar que el empeño existe
    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id) },
      include: { articulos: true }
    });
    if (!empeno) return res.status(404).json({ msg: "Empeño no encontrado" });

    const nuevoArticulo = await prisma.articulo.create({
      data: {
        nombre_articulo,
        tipo_articulo,
        valor_estimado: parseFloat(valor_estimado),
        estado: "empeñado",
        id_empeno_fk: Number(id)
      },
    });

    // Actualizar valor_total del empeño
    const nuevoValorTotal = empeno.valor_total + parseFloat(valor_estimado);
    await prisma.empeño.update({
      where: { id_empeno_pk: Number(id) },
      data: { valor_total: nuevoValorTotal }
    });

    res.status(201).json({ 
      msg: "Artículo agregado al empeño exitosamente", 
      nuevoArticulo,
      nuevoValorTotal
    });
  } catch (error) {
    console.error("Error al agregar artículo al empeño:", error);
    res.status(500).json({ error: error.message });
  }
};

// Agregar un préstamo a un empeño existente
export const agregarPrestamoAEmpeno = async (req, res) => {
  try {
    const { id } = req.params; // ID del empeño
    const { monto_solicitado, tasa_interes_mensual, meses_duracion = 6, observaciones } = req.body;
    const meses = parseInt(meses_duracion);
    const tasa = parseFloat(tasa_interes_mensual);

    if (!id || isNaN(Number(id))) {
      return res.status(400).json({ msg: "ID de empeño inválido" });
    }

    // Validar que exista el empeño
    const empeno = await prisma.empeño.findUnique({
      where: { id_empeno_pk: Number(id) },
      include: {
        articulos: true,
        prestamos: true
      }
    });

    if (!empeno) {
      return res.status(404).json({ msg: "Empeño no encontrado" });
    }

    // Calcular monto total ya prestado
    const montoPrestado = empeno.prestamos.reduce((sum, p) => sum + p.monto_prestamo, 0);
    const montoDisponible = empeno.valor_total - montoPrestado;

    // Validar que el monto solicitado no exceda el disponible
    if (parseFloat(monto_solicitado) > montoDisponible) {
      return res.status(400).json({ 
        msg: `El monto solicitado ($${parseFloat(monto_solicitado).toLocaleString()}) excede el monto disponible ($${montoDisponible.toLocaleString()})`,
        avaluo_total: empeno.valor_total,
        monto_prestado: montoPrestado,
        monto_disponible: montoDisponible
      });
    }

    // Validar tasa de interés
    if (!tasa || tasa <= 0) {
      return res.status(400).json({ msg: "La tasa de interés mensual es requerida y debe ser mayor a 0" });
    }

    // Crear el préstamo
    const fechaInicio = new Date();
    const fechaFin = new Date(fechaInicio);
    fechaFin.setMonth(fechaFin.getMonth() + meses);

    const nuevoPrestamo = await prisma.prestamo.create({
      data: {
        id_empeno_fk: Number(id),
        monto_prestamo: parseFloat(monto_solicitado),
        fecha_inicio: fechaInicio,
        fecha_fin: fechaFin,
        estado: "pendiente"
      },
      include: {
        empeño: {
          include: {
            usuario: {
              select: {
                id_usuario_pk: true,
                nombre_usuario: true,
                correo_usuario: true
              }
            }
          }
        }
      }
    });

    // Generar intereses mensuales basados en el monto prestado
    const intereses = [];
    for (let i = 1; i <= meses; i++) {
      const mesInteres = new Date(fechaInicio);
      mesInteres.setMonth(mesInteres.getMonth() + i);
      const mesString = mesInteres.toISOString().slice(0, 7); // YYYY-MM

      intereses.push({
        id_empeno_fk: Number(id),
        mes_interes: mesString,
        valor_interes: parseFloat(monto_solicitado) * (tasa / 100),
        estado: "generado",
        fecha_calculada: new Date()
      });
    }

    // Crear todos los intereses
    for (const interes of intereses) {
      await prisma.interes.create({
        data: interes
      });
    }

    // Actualizar el monto disponible
    const nuevoMontoDisponible = montoDisponible - parseFloat(monto_solicitado);

    res.status(201).json({ 
      msg: "Préstamo agregado exitosamente", 
      prestamo: nuevoPrestamo,
      intereses_generados: intereses.length,
      monto_disponible: nuevoMontoDisponible,
      tasa_interes: tasa_interes_mensual
    });
  } catch (error) {
    console.error("Error al agregar préstamo al empeño:", error);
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
