/**
 * @swagger
 * tags:
 *   name: Empeños
 *   description: Registro y gestión de empeños.
 */

/**
 * @swagger
 * /admin/empenos:
 *   get:
 *     summary: Listar todos los empeños
 *     tags: [Empeños]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de empeños obtenida correctamente
 *
 *   post:
 *     summary: Crear un nuevo empeño
 *     tags: [Empeños]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               id_usuario_fk:
 *                 type: integer
 *               valor_total:
 *                 type: number
 *               articulos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     nombre_articulo:
 *                       type: string
 *                     tipo_articulo:
 *                       type: string
 *                     valor_estimado:
 *                       type: number
 *     responses:
 *       201:
 *         $ref: '#/components/responses/Created'
 */
