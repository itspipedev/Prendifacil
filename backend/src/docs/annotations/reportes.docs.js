/**
 * @swagger
 * tags:
 *   name: Reportes
 *   description: Consultas y reportes del sistema (solo admin).
 */

/**
 * @swagger
 * /admin/reportes/resumen:
 *   get:
 *     summary: Obtener resumen general del sistema
 *     tags: [Reportes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reporte generado correctamente
 *
 * /admin/reportes/usuarios:
 *   get:
 *     summary: Generar reporte de usuarios
 *     tags: [Reportes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Reporte de usuarios
 */
