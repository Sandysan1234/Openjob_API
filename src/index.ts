import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { jwt } from "hono/jwt";
import { checkDbConnection } from "./lib/db/db";
import { errorHandler } from "./middleware/errorHandler";
import { requireAuth, requireRole } from "./middleware/auth";

// import modules
import authRoutes from "./modules/auth/routes";
import userRoutes from "./modules/users/routes"

import { register } from "./modules/auth/service";

const app = new Hono();

// Middleware global
app.use("*", logger());
app.use("*", cors({ origin: process.env.CORS_ORIGIN || "*" }));

// public routes
app.route("/auth", authRoutes);

// user routes
app.route("/api/users", userRoutes)

app.get(
  "/api/recruiter/dashboard",
  requireAuth(process.env.JWT_SECRET!),
  requireRole("recruiter", "admin"),
  async (c) => {
    return c.json({
      success: true,
      data: { messages: "welcome to the recruiter!" },
    });
  },
);

// Health check
app.get("/health", async (c) => {
  const dbOK = await checkDbConnection();
  return c.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: { database: dbOK ? "connected" : "disconnected" },
  });
});

// Root endpoint
app.get("/", (c) =>
  c.json({
    message: "OpenJob API V2 (Simplified) is running!",
    endpoints: {
      register: "/api/auth/register (POST)",
      login: "/api/auth/login (POST)",
      recruiterDashboard: "/api/recruiter/dashboard (GET, protected)",
      jobs: "/api/jobs (CRUD, protected)",
    },
  }),
);

// Example: protected route dengan @hono/jwt
// (akan kita pakai di Part 2)
// app.use("/api/*", jwt({ secret: process.env.JWT_SECRET! }));

// Error handler (paling akhir)
app.onError(errorHandler);

export default {
  port: process.env.PORT || 3000,
  fetch: app.fetch,
};
