import { describe, it, expect } from "vitest";
import { Hono } from "hono";
import { health } from "../../routes/health.js";

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const app = new Hono();
    app.route("/health", health);

    const res = await app.request("/health");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: "ok" });
  });
});
