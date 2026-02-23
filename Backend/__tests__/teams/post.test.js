const {
  resetMockTeamObject,
  mockTeamObject,
} = require("../helpers/mocks.helper");

const request = require("supertest");
const app = require("../../server.js");
const {
  createValidToken,
  createExpiredToken,
  createInvalidToken,
  getAuthHeader,
  expectUnauthorized,
  expectCreated,
  expectNotFound,
  expectAccess,
  expectForbidden,
} = require("../helpers/auth.helper");

describe("Teams POST Routes", () => {
  let managerToken;
  let adminToken;
  let userToken;
  let expiredToken;
  let newTeam;
  let existingTeamConflict;
  beforeAll(() => {
    // Token avec rôle manager (autorisé)
    managerToken = createValidToken({ role: "manager" });
    // Token avec rôle admin (autorisé)
    adminToken = createValidToken({
      id: 2,
      email: "admin@example.com",
      role: "admin",
    });
    // Token avec rôle user (non autorisé)
    userToken = createValidToken({
      id: 3,
      email: "user@example.com",
      role: "user",
    });
    expiredToken = createExpiredToken();
    newTeam = {
      name: "New Test Team",
      manager_id: 2,
      description: "This is a new test team",
    };
    existingTeamConflict = {
      name: "Existing Team Name",
      manager_id: 2,
      description: "This name already exists elsewhere",
    };
  });

  // Reset le mock entre chaque test PUT pour éviter les interférences
  beforeEach(() => {
    // Utilise la fonction centralisée pour réinitialiser le mock
    resetMockTeamObject();
  });

  describe("POST /api/teams", () => {
    test("should create a team when authenticated as manager", async () => {
      const response = await request(app)
        .post("/api/teams")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newTeam);
      expectCreated(response);
    });

    test("should return 400 when team name is already taken", async () => {
      const response = await request(app)
        .post("/api/teams")
        .set("Authorization", getAuthHeader(adminToken))
        .send(existingTeamConflict);
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Ce nom d'équipe est déjà utilisé");
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).post("/api/teams").send(newTeam);
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .post("/api/teams")
        .set("Authorization", getAuthHeader(createInvalidToken()))
        .send(newTeam);
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .post("/api/teams")
        .set("Authorization", getAuthHeader(expiredToken))
        .send(newTeam);
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .post("/api/teams")
        .set("Authorization", getAuthHeader(userToken))
        .send(newTeam);
      expectForbidden(response);
    });
  });

  describe("PUT /api/teams/:id", () => {
    test("should return 404 for non-existing team", async () => {
      const response = await request(app)
        .put("/api/teams/999")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newTeam);
      expectNotFound(response);
    });

    test("should return 400 if team name is already taken", async () => {
      const response = await request(app)
        .put("/api/teams/1")
        .set("Authorization", getAuthHeader(managerToken))
        .send(existingTeamConflict);
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Ce nom d'équipe est déjà utilisé");
    });

    test("should update a team when authenticated as manager", async () => {
      const response = await request(app)
        .put("/api/teams/1")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newTeam);
      expectAccess(response);
      // Vérifier que la méthode update a été appelée
      expect(mockTeamObject.update).toHaveBeenCalled();
      // Vérifier que l'objet mock a été mis à jour avec les nouvelles valeurs
      expect(mockTeamObject.name).toBe("New Test Team");
      expect(mockTeamObject.description).toBe("This is a new test team");
      expect(mockTeamObject.manager_id).toBe(2);
    });

    test("should handle partial updates", async () => {
      // Envoi seulement le nom à mettre à jour
      const partialUpdate = { name: "Only Name Updated" };
      const response = await request(app)
        .put("/api/teams/1")
        .set("Authorization", getAuthHeader(adminToken))
        .send(partialUpdate);
      expectAccess(response);
      // Vérifier que la méthode update a été appelée avec TOUS les champs
      // (le contrôleur passe tous les champs, même ceux non modifiés)
      expect(mockTeamObject.update).toHaveBeenCalledWith({
        name: "Only Name Updated", // Nouvelle valeur
        manager_id: 1, // Valeur existante conservée
        description: "Mock Description", // Valeur existante conservée
      });
      // Vérifier que seul le nom a changé
      expect(mockTeamObject.name).toBe("Only Name Updated");
      expect(mockTeamObject.description).toBe("Mock Description"); // Inchangé
      expect(mockTeamObject.manager_id).toBe(1); // Inchangé
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).put("/api/teams/1").send(newTeam);
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .put("/api/teams/1")
        .set("Authorization", getAuthHeader(createInvalidToken()))
        .send(newTeam);
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .put("/api/teams/1")
        .set("Authorization", getAuthHeader(expiredToken))
        .send(newTeam);
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .put("/api/teams/1")
        .set("Authorization", getAuthHeader(userToken))
        .send(newTeam);
      expectForbidden(response);
    });
  });
});
