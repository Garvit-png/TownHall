import { Pool } from "pg";

// Supabase Transaction Pooler (port 6543) is designed for serverless
// It handles connection pooling at the infrastructure level
// Safe for 1000+ concurrent users

let pool: Pool | null = null;

export function getPool(): Pool {
  if (!pool) {
    // Always use DATABASE_URL (transaction pooler, port 6543)
    // This is Supabase's connection pooler - handles high concurrency
    const connectionString = process.env.DATABASE_URL;

    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      // Increased pool size for high concurrency
      // Supabase pooler can handle this easily
      max: 10, // Increased from 2 to 10
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 5000,
    });

    pool.on("error", (err) => {
      console.error("DB pool error:", err.message);
      pool = null; // Reset pool on error so it reconnects
    });
  }
  return pool;
}

export const db = {
  query: async (text: string, params?: any[]) => {
    try {
      return await getPool().query(text, params);
    } catch (err: any) {
      // Reset pool on connection errors so next request gets fresh connection
      if (err.code === "ECONNRESET" || err.code === "ETIMEDOUT" || err.code === "57P01") {
        pool = null;
      }
      console.error("DB Query Error:", err.message);
      throw err;
    }
  },
};
