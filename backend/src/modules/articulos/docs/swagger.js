/**
 * @swagger
 * tags:
 *   name: Articulos
 *   description: Article/Item management endpoints
 */

/**
 * @swagger
 * /api/articulos:
 *   get:
 *     summary: Get all articles
 *     tags: [Articulos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of articles
 */

/**
 * @swagger
 * /api/articulos/{id}:
 *   get:
 *     summary: Get article by ID
 *     tags: [Articulos]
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
 *         description: Article details
 */

export default {};
