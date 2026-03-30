import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { SignJWT } from "jose";
import { authMiddleware } from "../../middleware/auth.js";

const JWT_SECRET = "test-jwt-secret-must-be-at-least-32-chars!";
const secret = new TextEncoder().encode(JWT_SECRET);

async function makeToken(expiresIn = "1h") {
  return new SignJWT({ sub: "user-id", email: "admin@test.com" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(expiresIn)
    .sign(secret);
}

function buildApp() {
  const app = new Hono();
  app.use("/mcp", authMiddleware);
  app.post("/mcp", (c) => c.json({ ok: true }));
  return app;
}

describe("authMiddleware", () => {
  it("allows requests with a valid JWT", async () => {
    const token = await makeToken();
    const res = await buildApp().request("/mcp", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
  });

  it("rejects requests with no Authorization header", async () => {
    const res = await buildApp().request("/mcp", { method: "POST" });
    expect(res.status).toBe(401);
  });

  it("rejects requests with malformed header (no Bearer prefix)", async () => {
    const token = await makeToken();
    const res = await buildApp().request("/mcp", {
      method: "POST",
      headers: { Authorization: token },
    });
    expect(res.status).toBe(401);
  });

  it("rejects requests with an expired JWT", async () => {
    const expiredAt = Math.floor(Date.now() / 1000) - 10;
    const token = await new SignJWT({ sub: "user-id", email: "admin@test.com" })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime(expiredAt)
      .sign(secret);

    const res = await buildApp().request("/mcp", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(401);
  });

  it("rejects requests with a token signed with a different secret", async () => {
    const wrongSecret = new TextEncoder().encode("completely-different-secret-32chars");
    const token = await new SignJWT({ sub: "user-id" })
      .setProtectedHeader({ alg: "HS256" })
      .setExpirationTime("1h")
      .sign(wrongSecret);

    const res = await buildApp().request("/mcp", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status).toBe(401);
  });
});
