const {
  mockUserObject,
  resetMockUserObject,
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
  expectAccess,
  expectNotFound,
  expectForbidden,
} = require("../helpers/auth.helper");

describe("Users POST Routes", () => {
  let validToken;
  let expiredToken;
  let newUser;
  let managerToken;
  let adminToken;
  let userToken;
  let newUserEmailConflict;
  beforeAll(() => {
    // Créer les tokens pour les tests
    validToken = createValidToken();
    expiredToken = createExpiredToken();

    newUser = {
      first_name: "New",
      last_name: "User",
      email: "new.user@example.com",
      password: "newpassword",
      role: "employee",
      is_active: true,
      expected_clock_in: "09:00:00",
      expected_clock_out: "17:00:00",
    };
    newUserEmailConflict = {
      first_name: "New",
      last_name: "User",
      email: "john@example.com",
      password: "newpassword",
      role: "employee",
      is_active: true,
      expected_clock_in: "09:00:00",
      expected_clock_out: "17:00:00",
    };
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

  beforeEach(() => {
    // Utilise la fonction centralisée pour réinitialiser le mock
    resetMockUserObject();
  });

  describe("POST /api/users", () => {
    test("should create a user when authenticated as manager", async () => {
      const response = await request(app)
        .post("/api/users")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newUser);
      expectCreated(response);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data.email).toBe(newUser.email);
    });

    test("should return 400 when required fields are missing", async () => {
      const incompleteUser = {
        first_name: "New",
        last_name: "User",
        // email manquant
      };
      const response = await request(app)
        .post("/api/users")
        .set("Authorization", getAuthHeader(managerToken))
        .send(incompleteUser);
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should return 400 when email is already taken", async () => {
      const response = await request(app)
        .post("/api/users")
        .set("Authorization", getAuthHeader(validToken))
        .send(newUserEmailConflict);
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).post("/api/users").send(newUser);
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .post("/api/users")
        .set("Authorization", getAuthHeader(createInvalidToken()))
        .send(newUser);
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .post("/api/users")
        .set("Authorization", getAuthHeader(expiredToken))
        .send(newUser);
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .post("/api/users")
        .set("Authorization", getAuthHeader(userToken))
        .send(newUser);
      expectForbidden(response);
    });
  });

  describe("PUT /api/users/:id", () => {
    test("should return 404 for non-existing user", async () => {
      const response = await request(app)
        .put("/api/users/999")
        .set("Authorization", getAuthHeader(validToken))
        .send(newUser);
      expectNotFound(response);
    });

    test("should return 400 when email is already taken", async () => {
      const response = await request(app)
        .put("/api/users/1")
        .set("Authorization", getAuthHeader(validToken))
        .send(newUserEmailConflict);
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Cet email est déjà utilisé");
    });

    test("should update a user when authenticated as manager", async () => {
      const response = await request(app)
        .put("/api/users/1")
        .set("Authorization", getAuthHeader(managerToken))
        .send(newUser);
      expectAccess(response);
      expect(mockUserObject.update).toHaveBeenCalled();
    });

    test("should return 401 when no token provided", async () => {
      const response = await request(app).put("/api/users/1").send(newUser);
      expectUnauthorized(response);
    });

    test("should return 403 when invalid token provided", async () => {
      const response = await request(app)
        .put("/api/users/1")
        .set("Authorization", getAuthHeader(createInvalidToken()))
        .send(newUser);
      expectUnauthorized(response);
    });

    test("should return 403 when expired token provided", async () => {
      const response = await request(app)
        .put("/api/users/1")
        .set("Authorization", getAuthHeader(expiredToken))
        .send(newUser);
      expectUnauthorized(response);
    });

    test("should return 403 when authenticated as user (insufficient role)", async () => {
      const response = await request(app)
        .put("/api/users/1")
        .set("Authorization", getAuthHeader(userToken))
        .send(newUser);
      expectForbidden(response);
    });
  });

  describe("POST /api/login", () => {
    test("should authenticate user and return user data", async () => {
      const response = await request(app).post("/api/login").send({
        email: "john@example.com",
        password: "correctpassword", // Mot de passe correct
      });
      expectAccess(response);
      expect(response.body.message).toBe("Connexion réussie");
      expect(response.body.data).toHaveProperty("user");
      expect(response.body.data.user).toHaveProperty(
        "email",
        "john@example.com"
      );
    });

    test("should return 400 when email is missing", async () => {
      const response = await request(app).post("/api/login").send({
        password: "password123",
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email et mot de passe requis");
    });

    test("should return 400 when password is missing", async () => {
      const response = await request(app).post("/api/login").send({
        email: "john@example.com",
      });
      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email et mot de passe requis");
    });

    test("should return 404 when user does not exist", async () => {
      const response = await request(app).post("/api/login").send({
        email: "nonexistent@example.com",
        password: "password123",
      });
      expect(response.status).toBe(404);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Utilisateur non trouvé");
    });

    test("should return 401 when password is incorrect", async () => {
      const response = await request(app).post("/api/login").send({
        email: "john@example.com",
        password: "wrongpassword",
      });
      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Mot de passe incorrect");
    });
  });

  describe("POST /api/logout", () => {
    test("should log out the user and clear the token cookie", async () => {
      const response = await request(app).post("/api/logout").send();

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Déconnecté avec succès");

      // Vérifier que le cookie token a été supprimé
      const cookies = response.headers["set-cookie"];
      if (cookies) {
        const tokenCookie = cookies.find((cookie) =>
          cookie.startsWith("token=")
        );
        if (tokenCookie) {
          // Le cookie devrait être vide ou expiré
          expect(tokenCookie).toMatch(/token=;|token=\s*;/);
        }
      }
    });
  });
});
