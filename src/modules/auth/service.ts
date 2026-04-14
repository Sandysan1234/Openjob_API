import { eq } from "drizzle-orm";
import { db } from "../../lib/db/db";
import { users } from "../../lib/db/schema";
import { hashPassword, verifyPassword } from "../../lib/utils/password";
import { sign, verify } from "hono/jwt";
import type { User } from "../../types";

// Payload yang akan disign ke JWT
type JWTPayload = {
  sub: string; // user ID
  email: string;
  role: string;
};

export const register = async (input: {
  email: string;
  password: string;
  fullName: string;
}) => {
  // Cek user sudah ada?
  const existing = await db.query.users.findFirst({
    where: eq(users.email, input.email),
  });

  if (existing) {
    throw new Error("Email already registered");
  }

  // Hash password & insert
  const hashedPassword = await hashPassword(input.password);

  const [newUser] = await db
    .insert(users)
    .values({
      email: input.email,
      password: hashedPassword,
      fullName: input.fullName,
      role: "job_seeker", // default role
    })
    .returning();

  return {
    id: newUser.id,
    email: newUser.email,
    fullName: newUser.fullName,
    role: newUser.role,
  };
};

export const login = async (input: { email: string; password: string }) => {
  const user = await db.query.users.findFirst({
    where: eq(users.email, input.email),
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const isValid = await verifyPassword(input.password, user.password);
  if (!isValid) {
    throw new Error("Invalid email or password");
  }

  // Sign JWT
  const token = await sign(
    { sub: user.id, email: user.email, role: user.role } as JWTPayload,
    process.env.JWT_SECRET!,
  );

  return {
    token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    },
  };
};

// Utility: verify token & return payload
export const getCurrentUser = async (token: string) => {
  try {
    const payload = (await verify(
      token,
      process.env.JWT_SECRET!,
      "HS256",
    )) as JWTPayload;

    const user = await db.query.users.findFirst({
      where: eq(users.id, payload.sub),
      columns: { password: false }, // exclude password
    });

    if (!user) {
      throw new Error("User not found");
    }

    return user as Omit<typeof users.$inferSelect, "password">;
  } catch {
    throw new Error("Invalid or expired token");
  }
};
