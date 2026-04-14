import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { updateProfileSchema, changePasswordSchema } from "../../types";
import { getProfile, updateProfile, changePassword } from "./service";
import { requireAuth, getCurrentUser } from "../../middleware/auth";
import { createErrorResponse, createSuccessResponse } from "../../lib/utils/response";

const users = new Hono();

users.use("*", requireAuth(process.env.JWT_SECRET!));


users.get("/me", async (c) => {
  try {
    const { sub: userId } = getCurrentUser(c);
    const profile = await getProfile(userId);
    return c.json(createSuccessResponse(profile, "Profile retrieved"));
  } catch (err: any) {
    return c.json(createErrorResponse(err.message || "Failed to get profile", 400));
  }
});

users.put("/me", zValidator("json", updateProfileSchema), async (c) => {
  try {
    const { sub: userId } = getCurrentUser(c);
    const input = c.req.valid("json");
    const updated = await updateProfile(userId, input);
    return c.json(createSuccessResponse(updated, "Profile updated"));
  } catch (err: any) {
    return c.json(createErrorResponse(err.message || "Failed to update profile", 400));
  }
});

// POST /api/users/change-password
users.post("/change-password", zValidator("json", changePasswordSchema), async (c) => {
  try {
    const { sub: userId } = getCurrentUser(c);
    const input = c.req.valid("json");
    await changePassword(userId, input);
    return c.json(createSuccessResponse(null, "Password changed successfully"));
  } catch (err: any) {
    return c.json(createErrorResponse(err.message || "Failed to change password", 400));
  }
});

export default users;