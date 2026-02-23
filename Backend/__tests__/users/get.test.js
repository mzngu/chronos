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

describe("Users GET Routes", () => {
  let expiredToken;
  let invalidToken;
  let managerToken;
  let adminToken;
  let userToken;
  let validToken;
  beforeAll(() => {
    expiredToken = createExpiredToken();
    validToken = createValidToken();
    invalidToken = createInvalidToken();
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

  describe("GET /api/users", () => {
    test("should return users when authenticated as manager", async () => {
      const response = await request(app)
        .get("/api/users")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/users");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/users")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/users")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .get("/api/users")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });
  });

  describe("GET /api/users/:id", () => {
    test("should return 1 user when authenticated", async () => {
      const response = await request(app)
        .get("/api/users/1")
        .set("Authorization", getAuthHeader(validToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/users/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/users/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/users/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 404 when user not found", async () => {
      const response = await request(app)
        .get("/api/users/999")
        .set("Authorization", getAuthHeader(validToken));
      expectNotFound(response);
    });
  });

  describe("GET /api/users/team/:teamId", () => {
    test("should return users of a team when authenticated", async () => {
      const response = await request(app)
        .get("/api/users/team/1")
        .set("Authorization", getAuthHeader(validToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/users/team/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/users/team/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/users/team/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return empty array when team not found", async () => {
      const response = await request(app)
        .get("/api/users/team/999")
        .set("Authorization", getAuthHeader(validToken));

      // La fonction SQL retourne un tableau vide si l'équipe n'existe pas
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBe(0);
    });
  });

  describe("GET /api/users/userIsActive/:id", () => {
    test("should return user active status when authenticated as manager", async () => {
      const response = await request(app)
        .get("/api/users/userIsActive/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
      expect(response.body).toHaveProperty("data");
      expect(typeof response.body.data).toBe("boolean");
      expect(response.body.data).toBe(true);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/users/userIsActive/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/users/userIsActive/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/users/userIsActive/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 404 when user not found", async () => {
      const response = await request(app)
        .get("/api/users/userIsActive/999")
        .set("Authorization", getAuthHeader(managerToken));
      expectNotFound(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .get("/api/users/userIsActive/1")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });
  });

  describe("GET /api/users/getUnapprovedManagers/all", () => {
    test("should return unapproved managers when authenticated as manager", async () => {
      const response = await request(app)
        .get("/api/users/getUnapprovedManagers/all")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
      expect(response.body).toHaveProperty("data");
      expect(response.body.data).toHaveLength(1);
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get(
        "/api/users/getUnapprovedManagers/all"
      );
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/users/getUnapprovedManagers/all")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/users/getUnapprovedManagers/all")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .get("/api/users/getUnapprovedManagers/all")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });
  });

  describe("GET /api/users/:userId/kpi", () => {
    test("should return user KPI when authenticated", async () => {
      const response = await request(app)
        .get("/api/users/1/kpi")
        .set("Authorization", getAuthHeader(validToken));
      expectAccess(response);
      expect(response.body).toHaveProperty("data");
      expect(typeof response.body.data).toBe("object");
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/users/1/kpi");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/users/1/kpi")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/users/1/kpi")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 404 when user not found", async () => {
      const response = await request(app)
        .get("/api/users/999/kpi")
        .set("Authorization", getAuthHeader(validToken));
      expectNotFound(response);
    });
  });
});
