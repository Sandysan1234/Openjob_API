import { ErrorHandler } from "hono";
import { ZodError } from "zod"; // Pastikan sudah di-import

export const errorHandler: ErrorHandler = (err, c) => {
  console.error("Error:", err);

  // GUNAKAN instanceof BUKAN err.name
  if (err instanceof ZodError) {
    return c.json(
      {
        error: "Validation failed",
        details: err.issues, // Sekarang TypeScript mengenali properti ini
      },
      400,
    );
  }

  // Handle JWT errors
  if (err.message === "JWT token is missing" || err.message.includes("JWT")) {
    return c.json({ error: "Unauthorized" }, 401);
  }

  // Default error
  return c.json(
    {
      error:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Internal server error",
    },
    500,
  );
};