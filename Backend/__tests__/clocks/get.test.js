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
  let userToken;
  let validToken;
  beforeAll(() => {
    expiredToken = createExpiredToken();
    validToken = createValidToken();
    invalidToken = createInvalidToken();
    // Token avec rôle manager (autorisé)
    managerToken = createValidToken({ role: "manager" });
    // Token avec rôle user (non autorisé)
    userToken = createValidToken({
      id: 3,
      email: "user@example.com",
      role: "user",
    });
  });

  describe("GET /api/clocks", () => {
    test("should return clocks when authenticated as manager", async () => {
      const response = await request(app)
        .get("/api/clocks")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/clocks");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/clocks")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/clocks")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .get("/api/clocks")
        .set("Authorization", getAuthHeader(userToken));
      expectForbidden(response);
    });
  });

  describe("GET /api/clocks/:id", () => {
    test("should return 1 clock when authenticated", async () => {
      const response = await request(app)
        .get("/api/clocks/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/clocks/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/clocks/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/clocks/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });

    test("should return 404 when clock not found", async () => {
      const response = await request(app)
        .get("/api/clocks/999")
        .set("Authorization", getAuthHeader(managerToken));
      expectNotFound(response);
    });
  });

  describe("GET /api/clocks/get/in/:idUser", () => {
    test("should return clocks in for a user when authenticated", async () => {
      const response = await request(app)
        .get("/api/clocks/get/in/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/clocks/get/in/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/clocks/get/in/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/clocks/get/in/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });
  });

  describe("GET /api/clocks/get/out/:idUser", () => {
    test("should return clocks out for a user when authenticated", async () => {
      const response = await request(app)
        .get("/api/clocks/get/out/1")
        .set("Authorization", getAuthHeader(managerToken));
      expectAccess(response);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).get("/api/clocks/get/out/1");
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .get("/api/clocks/get/out/1")
        .set("Authorization", getAuthHeader(invalidToken));
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .get("/api/clocks/get/out/1")
        .set("Authorization", getAuthHeader(expiredToken));
      expectUnauthorized(response);
    });
  });
});
