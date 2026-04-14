import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });

// Utility: cek koneksi
export const checkDbConnection = async () => {
  try {
    await sql`SELECT 1`;
    return true;
  } catch {
    return false;
  }
};
