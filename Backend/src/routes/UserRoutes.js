const express = require("express");
const router = express.Router();
const userController = require("../controllers/UserController");
const authMiddleware = require("../middleWare/AuthMiddleWare");
const roleMiddleware = require("../middleWare/RoleMiddleware");
const { connectionLimiter } = require("../middleWare/RateLimitMiddleware");

/**
 * @openapi
 * tags:
 *   - name: Authentification
 *     description: Gestion de l'authentification et de la session utilisateur
 *   - name: Utilisateurs
 *     description: Opérations liées à la gestion des utilisateurs
 */

/**
 * @openapi
 * /api/login:
 *   post:
 *     summary: Connexion d’un utilisateur
 *     tags: [Authentification]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@admin.com
 *               password:
 *                 type: string
 *                 example: admin
 *     responses:
 *       200:
 *         description: Connexion réussie, renvoie le token JWT
 *       401:
 *         description: Identifiants invalides
 */
router.post("/login", connectionLimiter, userController.login);

/**
 * @openapi
 * /api/logout:
 *   post:
 *     summary: Déconnexion de l’utilisateur
 *     tags: [Authentification]
 *     responses:
 *       200:
 *         description: Déconnexion réussie
 */
router.post("/logout", userController.logout);

/**
 * @openapi
 * /api/checkauth:
 *   get:
 *     summary: Vérifie le token et renvoie les informations de l'utilisateur connecté
 *     tags: [Authentification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Informations de l’utilisateur connecté
 *       401:
 *         description: Token invalide ou expiré
 */
router.get("/checkauth", authMiddleware, (req, res) => {
  req.params.id = req.user.id;
  userController.getUserById(req, res);
});

/**
 * @openapi
 * /api/users:
 *   get:
 *     summary: Récupère tous les utilisateurs
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *   post:
 *     summary: Crée un nouvel utilisateur
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - firstname
 *               - lastname
 *               - email
 *               - password
 *               - role
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: Alice
 *               lastname:
 *                 type: string
 *                 example: Dupont
 *               email:
 *                 type: string
 *                 example: alice@entreprise.com
 *               password:
 *                 type: string
 *                 example: Passw0rd!
 *               role:
 *                 type: string
 *                 enum: [admin, manager, employee]
 *     responses:
 *       201:
 *         description: Utilisateur créé avec succès
 */
router.get(
  "/users",
  authMiddleware,
  roleMiddleware("admin", "manager", "employee"),
  userController.getAllUsers
);

router.post(
  "/users",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  userController.createUser
);

/**
 * @openapi
 * /api/users/{id}:
 *   get:
 *     summary: Récupère un utilisateur par son ID
 *     tags: [Utilisateurs]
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
 *         description: Détails de l’utilisateur
 *       404:
 *         description: Utilisateur non trouvé
 *   put:
 *     summary: Met à jour un utilisateur
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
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
 *               firstname:
 *                 type: string
 *               lastname:
 *                 type: string
 *               email:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: Utilisateur mis à jour
 *   delete:
 *     summary: Supprime un utilisateur
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Utilisateur supprimé
 */
router.get("/users/:id", authMiddleware, userController.getUserById);
router.put(
  "/users/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  userController.updateUser
);
router.delete(
  "/users/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  userController.deleteUser
);

/**
 * @openapi
 * /api/users/team/{teamId}:
 *   get:
 *     summary: Récupère tous les utilisateurs d’une équipe
 *     tags: [Utilisateurs]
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
 *         description: Liste des utilisateurs de l’équipe
 */
router.get(
  "/users/team/:teamId",
  authMiddleware,
  userController.getAllUsersFromTeam
);

/**
 * @openapi
 * /api/users/userIsActive/{id}:
 *   get:
 *     summary: Vérifie si un utilisateur est actif
 *     tags: [Utilisateurs]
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
 *         description: Statut actif/inactif
 */
router.get(
  "/users/userIsActive/:id",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  userController.userIsActive
);

/**
 * @openapi
 * /api/users/{userId}/kpi:
 *   get:
 *     summary: Récupère les indicateurs de performance (KPI) d’un utilisateur
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: KPI de l’utilisateur
 */
router.get("/users/:userId/kpi", authMiddleware, userController.getUserKPI);

/**
 * @openapi
 * /api/users/getUnapprovedManagers/all:
 *   get:
 *     summary: Récupère la liste des managers non approuvés
 *     tags: [Utilisateurs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des managers à approuver
 */
router.get(
  "/users/getUnapprovedManagers/all",
  authMiddleware,
  roleMiddleware("admin", "manager"),
  userController.getUnapprovedManagers
);

module.exports = router;
