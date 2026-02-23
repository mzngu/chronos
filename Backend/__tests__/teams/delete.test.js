require("../helpers/mocks.helper");

const request = require("supertest");
const app = require("../../server.js");
const {
  createValidToken,
  createExpiredToken,
  createInvalidToken,
  getAuthHeader,
  expectUnauthorized,
  expectForbidden,
  expectNotFound,
  expectAccess,
} = require("../helpers/auth.helper");

describe("Teams DELETE Routes", () => {
  let managerToken;
  let adminToken;
  let userToken;
  let expiredToken;
  let invalidToken;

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
    // Tokens invalides
    expiredToken = createExpiredToken({ role: "manager" });
    invalidToken = createInvalidToken();
  });

  describe("DELETE /api/teams/:id", () => {
    test("should delete a team when authenticated as manager", async () => {
      const response = await request(app)
        .delete("/api/teams/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should delete a team when authenticated as admin", async () => {
      const response = await request(app)
        .delete("/api/teams/1")
        .set("Authorization", getAuthHeader(adminToken));
      expectAccess(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .delete("/api/teams/1")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).delete("/api/teams/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .delete("/api/teams/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .delete("/api/teams/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 404 when team does not exist", async () => {
      const response = await request(app)
        .delete("/api/teams/9999") // Assuming 9999 is a non-existent team ID
        .set("Authorization", getAuthHeader(managerToken));
      expectNotFound(response);
    });
  });
});
