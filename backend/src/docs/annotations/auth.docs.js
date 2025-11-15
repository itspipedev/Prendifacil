/**
 * @swagger
 * tags:
 *   name: Autenticación
 *   description: Registro e inicio de sesión de usuarios.
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Registrar un nuevo usuario
 *     tags: [Autenticación]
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
 *       400:
 *         description: Error al registrar usuario
 *
 * /auth/login:
 *   post:
 *     summary: Iniciar sesión
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               correo_usuario:
 *                 type: string
 *               password_usuario:
 *                 type: string
 *     responses:
 *       200:
 *         description: Retorna token JWT
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
