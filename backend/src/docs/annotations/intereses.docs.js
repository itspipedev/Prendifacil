/**
 * @swagger
 * tags:
 *   name: Intereses
 *   description: Cálculo y control de intereses mensuales.
 */

/**
 * @swagger
 * /admin/intereses:
 *   get:
 *     summary: Listar todos los intereses
 *     tags: [Intereses]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de intereses obtenida correctamente
 *
 *   post:
 *     summary: Registrar un interés mensual
 *     tags: [Intereses]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_prestamo_fk:
 *                 type: integer
 *               mes_interes:
 *                 type: string
 *               valor_interes:
 *                 type: number
 *     responses:
 *       201:
 *         $ref: '#/components/responses/Created'
 */
