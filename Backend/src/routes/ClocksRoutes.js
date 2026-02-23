const express = require("express");
const router = express.Router();
const clocksController = require("../controllers/ClocksController");
const authMiddleware = require("../middleWare/AuthMiddleWare");
const roleMiddleware = require("../middleWare/RoleMiddleware");

/**
 * @openapi
 * tags:
 *   - name: Clocks
 *     description: Gestion des pointages (heures d’entrée/sortie)
 */

/**
 * @openapi
 * /api/clocks:
 *   get:
 *     summary: Récupère la liste de tous les pointages
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des enregistrements de pointage
 *   post:
 *     summary: Crée un nouveau pointage manuellement
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *               - clockIn
 *               - clockOut
 *             properties:
 *               userId:
 *                 type: integer
 *                 example: 5
 *               clockIn:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-10-24T08:00:00Z"
 *               clockOut:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-10-24T17:00:00Z"
 *     responses:
 *       201:
 *         description: Pointage créé avec succès
 */
router.get(
  "/clocks",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  clocksController.getAllClocks
);

router.post(
  "/clocks",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  clocksController.createClock
);

/**
 * @openapi
 * /api/clocks/{id}:
 *   get:
 *     summary: Récupère un pointage spécifique par ID
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Détails du pointage
 *       404:
 *         description: Pointage non trouvé
 *   put:
 *     summary: Met à jour un pointage
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               clockIn:
 *                 type: string
 *                 format: date-time
 *               clockOut:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Pointage mis à jour
 *   delete:
 *     summary: Supprime un pointage
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Pointage supprimé
 */
router.get("/clocks/:id", authMiddleware, clocksController.getClockById);

router.get("/clocks/get/byuserbydate/:idUser", authMiddleware, clocksController.getClockByDateAndUserId);

router.put(
  "/clocks/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  clocksController.updateClock
);

router.delete(
  "/clocks/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  clocksController.deleteClock
);

/**
 * @openapi
 * /api/clocks/get/in/{idUser}:
 *   get:
 *     summary: Récupère le dernier pointage d’entrée d’un utilisateur
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idUser
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Détails du dernier "clock in"
 */
router.get(
  "/clocks/get/in/:idUser",
  authMiddleware,
  clocksController.getClockInByIdUser
);

/**
 * @openapi
 * /api/clocks/get/out/{idUser}:
 *   get:
 *     summary: Récupère le dernier pointage de sortie d’un utilisateur
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: idUser
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Détails du dernier "clock out"
 */
router.get(
  "/clocks/get/out/:idUser",
  authMiddleware,
  clocksController.getClockOutByIdUser
);

/**
 * @openapi
 * /api/clocks/in/{userId}:
 *   post:
 *     summary: Enregistre une entrée de travail ("clock in")
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Entrée enregistrée
 */
router.post("/clocks/in/:userId", authMiddleware, clocksController.createClockIn);

/**
 * @openapi
 * /api/clocks/out/{userId}:
 *   post:
 *     summary: Enregistre une sortie de travail ("clock out")
 *     tags: [Clocks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Sortie enregistrée
 */
router.post("/clocks/out/:userId", authMiddleware, clocksController.createClockOut);

module.exports = router;
