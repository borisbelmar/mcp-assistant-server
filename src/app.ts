import { Hono } from "hono";
import { logger } from "hono/logger";
import { health } from "./routes/health.js";
import { env } from "./config/env.js";

export function createApp() {
  const app = new Hono();

  app.use("*", logger());

  // MCP OAuth 2.1 discovery — points AI clients to the API's auth endpoints
  app.get("/.well-known/oauth-authorization-server", (c) => {
    const apiUrl = env.BACKEND_API_URL;
    return c.json({
      issuer: apiUrl,
      authorization_endpoint: `${apiUrl}/oauth/authorize`,
      token_endpoint: `${apiUrl}/oauth/token`,
      registration_endpoint: `${apiUrl}/oauth/register`,
      revocation_endpoint: `${apiUrl}/oauth/revoke`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
    });
  });

  app.route("/health", health);

  return app;
}
