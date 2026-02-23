const express = require("express");
const router = express.Router();
const teamController = require("../controllers/TeamController");
const authMiddleware = require("../middleWare/AuthMiddleWare");
const roleMiddleware = require("../middleWare/RoleMiddleware");

/**
 * @openapi
 * tags:
 *   - name: Équipes
 *     description: Gestion des équipes et indicateurs associés
 */

/**
 * @openapi
 * /api/teams:
 *   get:
 *     summary: Récupère la liste de toutes les équipes
 *     tags: [Équipes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des équipes
 *   post:
 *     summary: Crée une nouvelle équipe
 *     tags: [Équipes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Équipe commerciale
 *               description:
 *                 type: string
 *                 example: Équipe en charge des ventes
 *     responses:
 *       201:
 *         description: Équipe créée avec succès
 */
router.get(
  "/teams",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.getAllTeams
);

router.post(
  "/teams",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.createTeam
);

/**
 * @openapi
 * /api/teams/{id}:
 *   get:
 *     summary: Récupère les détails d’une équipe par son ID
 *     tags: [Équipes]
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
 *         description: Détails de l’équipe
 *       404:
 *         description: Équipe non trouvée
 *   put:
 *     summary: Met à jour une équipe existante
 *     tags: [Équipes]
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
 *               name:
 *                 type: string
 *                 example: Équipe marketing
 *               description:
 *                 type: string
 *                 example: Nouvelle description
 *     responses:
 *       200:
 *         description: Équipe mise à jour
 *   delete:
 *     summary: Supprime une équipe
 *     tags: [Équipes]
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
 *         description: Équipe supprimée
 */
router.get(
  "/teams/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.getTeamsById
);

router.put(
  "/teams/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.updateTeam
);

router.put(
  "/teams/createwithusers/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.createTeamWithUsers
);

router.delete(
  "/teams/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.deleteTeam
);

/**
 * @openapi
 * /api/teams/{teamId}/kpi:
 *   get:
 *     summary: Récupère les indicateurs de performance (KPI) d’une équipe
 *     tags: [Équipes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: teamId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Données de KPI de l’équipe
 */
router.get(
  "/teams/:teamId/kpi",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.getTeamKPI
);

/**
 * @openapi
 * /api/teams/name/{id}:
 *   get:
 *     summary: Récupère le nom de l’équipe d’un utilisateur
 *     tags: [Équipes]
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
 *         description: Nom de l’équipe
 */
router.get(
  "/teams/name/:id",
  authMiddleware,
  teamController.getTeamNameByIdUser
);

/**
 * @openapi
 * /api/teams/usersinteam/{id}:
 *   get:
 *     summary: Récupère les utilisateurs appartenant à une équipe
 *     tags: [Équipes]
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
 *         description: Liste des utilisateurs dans l’équipe
 */
router.get(
  "/teams/usersinteam/:id",
  authMiddleware,
  teamController.getUsersinteam
);

/**
 * @openapi
 * /api/teams/teamActiveStatus/{id}:
 *   get:
 *     summary: Vérifie si une équipe est active
 *     tags: [Équipes]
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
 *         description: Statut actif/inactif de l’équipe
 */
router.get(
  "/teams/teamActiveStatus/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.teamActiveStatus
);

/**
 * @openapi
 * /api/teams/getTeamUserCount/{id}:
 *   get:
 *     summary: Renvoie le nombre d’utilisateurs dans une équipe
 *     tags: [Équipes]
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
 *         description: Nombre d’utilisateurs dans l’équipe
 */
router.get(
  "/teams/getTeamUserCount/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.getTeamUserCount
);

/**
 * @openapi
 * /api/global/kpi:
 *   get:
 *     summary: Récupère les indicateurs de performance (KPI) globaux
 *     tags: [Équipes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: endDate
 *         required: true
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Données de KPI globales
 */

router.get(
  "/global/kpi",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  teamController.getGlobalKPI
);

module.exports = router;
