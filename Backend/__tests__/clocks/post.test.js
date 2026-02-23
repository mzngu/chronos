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
  expectForbidden,
  expectCreated,
} = require("../helpers/auth.helper");

describe("Users GET Routes", () => {
  let expiredToken;
  let invalidToken;
  let managerToken;
  let userToken;
  let validToken;
  let newClock;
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
    newClock = {
      user_id: 2,
      date: "2023-01-01",
      clock_in: "09:00:00",
      clock_out: "17:00:00",
      user_id: 1,
    };
  });
  //   beforeEach(() => {
  //     // Utilise la fonction centralisée pour réinitialiser le mock
  //     resetMockUserObject();
  //   });

  describe("POST /api/clocks", () => {
    test("should create a clock when authenticated as manager", async () => {
      const response = await request(app)
        .post("/api/clocks")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newClock);
      expectCreated(response);
    });

    test("should return 401 when no token is provided", async () => {
      const response = await request(app).post("/api/clocks").send(newClock);
      expectUnauthorized(response);
    });

    test("should not create a clock when authenticated as user", async () => {
      const response = await request(app)
        .post("/api/clocks")
        .set("Authorization", getAuthHeader(userToken))
        .send(newClock);
      expectForbidden(response);
    });

    test("should return 401 when expired token is provided", async () => {
      const response = await request(app)
        .post("/api/clocks")
        .set("Authorization", getAuthHeader(expiredToken))
        .send(newClock);
      expectUnauthorized(response);
    });

    test("should return 401 when invalid token is provided", async () => {
      const response = await request(app)
        .post("/api/clocks")
        .set("Authorization", getAuthHeader(invalidToken))
        .send(newClock);
      expectUnauthorized(response);
    });

    test("should return 400 when required fields are missing", async () => {
      const incompleteClock = {
        user_id: 2,
        clock_out: "17:00:00",
        date: "2023-01-01",
        // clock_in manquant
      };
      const response = await request(app)
        .post("/api/clocks")
        .set("Authorization", getAuthHeader(managerToken))
        .send(incompleteClock);
      expect(response.status).toBe(400);
      expect(response.error).toBeDefined();
    });
  });

  describe("POST /api/clocks/in/:userId", () => {
    test("should clock in a user", async () => {
      const response = await request(app)
        .post("/api/clocks/in/2")
        .set("Authorization", getAuthHeader(managerToken))
        .send();
      expectCreated(response);
    });

    test("should return 404 when user does not exist", async () => {
      const response = await request(app)
        .post("/api/clocks/in/9999")
        .set("Authorization", getAuthHeader(managerToken))
        .send();
      expectNotFound(response);
    });

    test("should return 401 when no token is provided", async () => {
      const response = await request(app).post("/api/clocks/in/2").send();
      expectUnauthorized(response);
    });

    test("should return 401 when expired token is provided", async () => {
      const response = await request(app)
        .post("/api/clocks/in/2")
        .set("Authorization", getAuthHeader(expiredToken))
        .send();
      expectUnauthorized(response);
    });

    test("should return 401 when invalid token is provided", async () => {
      const response = await request(app)
        .post("/api/clocks/in/2")
        .set("Authorization", getAuthHeader(invalidToken))
        .send();
      expectUnauthorized(response);
    });
  });

  describe("POST /api/clocks/out/:userId", () => {
    test("should clock out a user", async () => {
      const response = await request(app)
        .post("/api/clocks/out/2")
        .set("Authorization", getAuthHeader(managerToken))
        .send();
      expectCreated(response);
    });

    test("should return 404 when user does not exist", async () => {
      const response = await request(app)
        .post("/api/clocks/out/9999")
        .set("Authorization", getAuthHeader(managerToken))
        .send();
      expectNotFound(response);
    });

    test("should return 401 when no token is provided", async () => {
      const response = await request(app).post("/api/clocks/out/2").send();
      expectUnauthorized(response);
    });

    test("should return 401 when expired token is provided", async () => {
      const response = await request(app)
        .post("/api/clocks/out/2")
        .set("Authorization", getAuthHeader(expiredToken))
        .send();
      expectUnauthorized(response);
    });

    test("should return 401 when invalid token is provided", async () => {
      const response = await request(app)
        .post("/api/clocks/out/2")
        .set("Authorization", getAuthHeader(invalidToken))
        .send();
      expectUnauthorized(response);
    });
  });

  describe("PUT /api/clocks/:id", () => {
    test("should return 404 for non-existing clock", async () => {
      const response = await request(app)
        .put("/api/clocks/9999")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newClock);
      expectNotFound(response);
    });
  });
});
