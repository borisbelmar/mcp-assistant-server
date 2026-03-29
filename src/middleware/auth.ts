import type { MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { jwtVerify, type JWTPayload } from "jose";
import { env } from "../config/env.js";

const secret = new TextEncoder().encode(env.JWT_SECRET);

declare module "hono" {
  interface ContextVariableMap {
    jwtPayload: JWTPayload;
  }
}

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const authorization = c.req.header("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new HTTPException(401, {
      message: "Missing or invalid Authorization header",
    });
  }

  const token = authorization.slice(7);

  try {
    const { payload } = await jwtVerify(token, secret);
    c.set("jwtPayload", payload);
  } catch {
    throw new HTTPException(401, { message: "Invalid or expired token" });
  }

  await next();
};
