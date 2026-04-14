import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { registerSchema, loginSchema } from "../../types";
import { register, login } from "./service";
import { createErrorResponse, createSuccessResponse } from "../../lib/utils/response";

const auth = new Hono();

// POST /register
auth.post("/register", zValidator("json", registerSchema), async (c) => {
  try {
    const input = c.req.valid("json");
    const result = await register(input);
    
    return c.json(
      createSuccessResponse(result, "Registration successful", 201),
      201
    );
  } catch (error: any) {
    return c.json(
      createErrorResponse(error.message || "Registration failed", 400),
      400
    );
  }
});

// POST /login
auth.post("/login", zValidator("json", loginSchema), async (c) => {
  try {
    const input = c.req.valid("json");
    const result = await login(input);
    
    return c.json(
      createSuccessResponse(result, "Login successful"),
      200
    );
  } catch (error: any) {
    return c.json(
      createErrorResponse(error.message || "Login failed", 401),
      401
    );
  }
});

export default auth;