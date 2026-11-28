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
      // Increased for extreme load (600+ concurrent users)
      max: 20, // Increased from 10 to 20
      min: 2, // Keep minimum connections alive
      idleTimeoutMillis: 30000, // 30s idle timeout
      connectionTimeoutMillis: 10000, // 10s connection timeout (increased from 5s)
      // Queue settings for high load
      allowExitOnIdle: false, // Keep connections alive
      maxUses: 7500, // Max uses before closing connection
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
