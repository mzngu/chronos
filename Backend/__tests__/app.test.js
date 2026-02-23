const request = require("supertest");
const app = require("../server.js");

describe("GET /", () => {
  it("should return API status JSON", async () => {
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("message", "Bienvenue sur mon API");
    expect(res.body).toHaveProperty("status", "running");
  });
});
