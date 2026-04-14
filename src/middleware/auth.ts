import { jwt } from "hono/jwt";
import type { Context, Next } from "hono";
// import { createErrorResponse } from "../utils/response";
import type { UserRole } from "../types";
import { createErrorResponse } from "../lib/utils/response";

// Middleware: verify JWT & attach user to context
export const requireAuth = (secret: string) => {
  return async (c: Context, next: Next) => {
    // Pakai middleware @hono/jwt bawaan
    const jwtMiddleware = jwt({
        secret,
        alg: "HS256",
    });
    
    try {
      await jwtMiddleware(c, next);
      // Jika sukses, payload JWT tersedia di c.jwt
      // Kita attach ke c.var.user untuk kemudahan
      (c.var as any).user = (c as any).jwt;
      await next();
    } catch (error) {
      return c.json(
        createErrorResponse("Unauthorized: Invalid or missing token", 401),
        401
      );
    }
  };
};

// Middleware: check role (RBAC)
export const requireRole = (...roles: UserRole[]) => {
  return async (c: Context, next: Next) => {
    const user = (c.var as any).user;
    
    if (!user) {
      return c.json(
        createErrorResponse("Unauthorized: Please login first", 401),
        401
      );
    }
    
    if (!roles.includes(user.role as UserRole)) {
      return c.json(
        createErrorResponse(`Forbidden: Requires role: ${roles.join(", ")}`, 403),
        403
      );
    }
    
    await next();
  };
};

// Helper: get current user from context (type-safe)
export const getCurrentUser = (c: Context) => {
  return (c.var as any).user as {
    sub: string; // user ID
    email: string;
    role: UserRole;
  };
};