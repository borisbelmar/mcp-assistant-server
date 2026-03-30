import { describe, it, expect } from "vitest";
import { createApp } from "../app.js";

describe("createApp", () => {
  it("GET /health returns 200", async () => {
    const app = createApp();
    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });

  it("GET /.well-known/oauth-authorization-server returns metadata", async () => {
    const app = createApp();
    const res = await app.request("/.well-known/oauth-authorization-server");
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body).toMatchObject({
      issuer: "http://localhost:3001",
      authorization_endpoint: "http://localhost:3001/oauth/authorize",
      token_endpoint: "http://localhost:3001/oauth/token",
      registration_endpoint: "http://localhost:3001/oauth/register",
      revocation_endpoint: "http://localhost:3001/oauth/revoke",
      response_types_supported: ["code"],
      grant_types_supported: expect.arrayContaining(["authorization_code", "refresh_token"]),
      code_challenge_methods_supported: ["S256"],
    });
  });

  it("unknown routes return 404", async () => {
    const app = createApp();
    const res = await app.request("/does-not-exist");
    expect(res.status).toBe(404);
  });
});
