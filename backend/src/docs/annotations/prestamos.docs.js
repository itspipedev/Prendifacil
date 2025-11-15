/**
 * @swagger
 * tags:
 *   name: Préstamos
 *   description: Control de préstamos asociados a empeños.
 */

/**
 * @swagger
 * /admin/prestamos:
 *   get:
 *     summary: Listar todos los préstamos
 *     tags: [Préstamos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de préstamos
 *
 *   post:
 *     summary: Crear un préstamo para un empeño
 *     tags: [Préstamos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_empeno_fk:
 *                 type: integer
 *               monto_prestamo:
 *                 type: number
 *               interes_mensual:
 *                 type: number
 *     responses:
 *       201:
 *         $ref: '#/components/responses/Created'
 */
