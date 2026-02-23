const jwt = require("jsonwebtoken");

const getJwtSecret = () => {
  return process.env.JWT_SECRET || "secret123";
};

const createTestUser = (userData = {}) => {
  const defaultUser = {
    id: 1,
    email: "test1@example.com",
    role: "manager",
    first_name: "Test",
    last_name: "User",
    password_hash: "hashedpassword",
  };

  return { ...defaultUser, ...userData };
};

const createValidToken = (userData = {}) => {
  const user = createTestUser(userData);
  // Créer le token avec la même structure que dans UserController.login
  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };
  return jwt.sign(tokenPayload, getJwtSecret(), { expiresIn: "1h" });
};

const createExpiredToken = (userData = {}) => {
  const user = createTestUser(userData);
  // Créer le token expiré avec la même structure que dans UserController.login
  const tokenPayload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };
  return jwt.sign(tokenPayload, getJwtSecret(), { expiresIn: "-1h" });
};

const createInvalidToken = () => {
  return "invalid-token";
};

const getAuthHeader = (token) => {
  return `Bearer ${token}`;
};

const expectAccess = (response) => {
  expect(response.status).toBe(200);
  expect(response.body).toBeDefined();
  expect(response.body.success).toBe(true);
};

const expectUnauthorized = (response) => {
  // Accepter 401 (non autorisé, pas de token) ou 403 (token invalide ou rôle insuffisant)
  expect([401, 403]).toContain(response.status);
  expect(response.body).toHaveProperty("success", false);
};

const expectForbidden = (response) => {
  expect(response.status).toBe(403);
  expect(response.body).toHaveProperty("message", "Access denied");
};

const expectNotFound = (response) => {
  expect(response.status).toBe(404);
  expect(response.body).toHaveProperty("success", false);
};

const expectCreated = (response) => {
  expect(response.status).toBe(201);
  expect(response.body).toBeDefined();
  expect(response.body.success).toBe(true);
};

module.exports = {
  createTestUser,
  createValidToken,
  createExpiredToken,
  createInvalidToken,
  getAuthHeader,
  expectAccess,
  expectCreated,
  expectUnauthorized,
  expectForbidden,
  expectNotFound,
  getJwtSecret,
};
