// Import des mocks centralisés
require("../helpers/mocks.helper");

const request = require("supertest");
const app = require("../../server.js");
const {
  createValidToken,
  createExpiredToken,
  createInvalidToken,
  getAuthHeader,
  expectUnauthorized,
  expectNotFound,
  expectAccess,
  expectForbidden,
} = require("../helpers/auth.helper");

describe("Teams GET Routes", () => {
  let managerToken;
  let adminToken;
  let userToken;
  beforeAll(() => {
    // Créer un token valide pour les tests
    validToken = createValidToken();
    expiredToken = createExpiredToken();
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
  });

  describe("GET /api/teams", () => {
    test("should return teams when authenticated as manager", async () => {
      const response = await request(app)
        .get("/api/teams")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/teams");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/teams")
        .set("Authorization", getAuthHeader(createInvalidToken()));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/teams")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .get("/api/teams")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });
  });

  describe("GET /api/teams/:id", () => {
    test("should return 1 team when authenticated", async () => {
      const response = await request(app)
        .get("/api/teams/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/teams/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/teams/1")
        .set("Authorization", getAuthHeader(createInvalidToken()));
      expectUnauthorized(response);
    });

    test("should return 404 when team not found", async () => {
      const response = await request(app)
        .get("/api/teams/999")
        .set("Authorization", getAuthHeader(managerToken));
      expectNotFound(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/teams/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });
  });
});
