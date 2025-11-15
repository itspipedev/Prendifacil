/**
 * @swagger
 * tags:
 *   name: Administración
 *   description: Gestión de usuarios por el administrador.
 */

/**
 * @swagger
 * /admin/usuarios:
 *   get:
 *     summary: Listar todos los usuarios (solo admin)
 *     tags: [Administración]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 *
 *   post:
 *     summary: Crear usuario manualmente (solo admin)
 *     tags: [Administración]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre_usuario:
 *                 type: string
 *               identificacion:
 *                 type: string
 *               correo_usuario:
 *                 type: string
 *               password_usuario:
 *                 type: string
 *     responses:
 *       201:
 *         $ref: '#/components/responses/Created'
 *
 * /admin/usuarios/{id}:
 *   delete:
 *     summary: Eliminar un usuario por ID (solo admin)
 *     tags: [Administración]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         $ref: '#/components/responses/Deleted'
 *       403:
 *         $ref: '#/components/responses/Forbidden'
 */
