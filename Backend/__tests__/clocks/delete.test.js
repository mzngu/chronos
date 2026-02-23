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

describe("Clocks DELETE Routes", () => {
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

  describe("DELETE /api/clocks/:id", () => {
    test("should delete a clock when authenticated as manager", async () => {
      const response = await request(app)
        .delete("/api/clocks/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .delete("/api/clocks/1")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });

    test("should return 401 when no token is provided", async () => {
      const response = await request(app).delete("/api/clocks/1");
      expectUnauthorized(response);
    });

    test("should return 403 when expired token is provided", async () => {
      const response = await request(app)
        .delete("/api/clocks/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token is provided", async () => {
      const response = await request(app)
        .delete("/api/clocks/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 404 when trying to delete a non-existing clock", async () => {
      const response = await request(app)
        .delete("/api/clocks/9999")
        .set("Authorization", getAuthHeader(managerToken));
      expectNotFound(response);
    });
  });
});
