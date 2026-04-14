import { eq } from "drizzle-orm";
import { db } from "../../lib/db/db";
import { users } from "../../lib/db/schema";
import { verifyPassword, hashPassword } from "../../lib/utils/password";
import type { UpdateProfileInput, ChangePasswordInput } from "../../types";

export const getProfile = async (userId: string) => {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { password: false }, // ⛔ Jangan return password
  });
  
  if (!user) throw new Error("User not found");
  return user;
};

export const updateProfile = async (userId: string, input: UpdateProfileInput) => {
  // Filter undefined values agar tidak overwrite field lain
  const cleanInput = Object.fromEntries(
    Object.entries(input).filter(([_, v]) => v !== undefined)
  ) as UpdateProfileInput;

  const [updated] = await db.update(users)
    .set({ ...cleanInput, updatedAt: new Date() })
    .where(eq(users.id, userId))
    .returning({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      avatarUrl: users.avatarUrl,
      updatedAt: users.updatedAt,
    });

  return updated;
};

export const changePassword = async (userId: string, input: ChangePasswordInput) => {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { password: true },
  });

  if (!user) throw new Error("User not found");

  //  Verifikasi password lama
  const isValid = await verifyPassword(input.currentPassword, user.password);
  if (!isValid) throw new Error("Current password is incorrect");

  // Hash password baru & update
  const newHash = await hashPassword(input.newPassword);
  await db.update(users)
    .set({ password: newHash, updatedAt: new Date() })
    .where(eq(users.id, userId));
  
  return { message: "Password updated successfully" };
};