import { Pool } from "pg";

// Singleton pool instance - shared across all API routes
// This prevents creating multiple pools in serverless environment

let globalPool: Pool | null = null;

export function getPool(): Pool {
  if (!globalPool) {
    // Use DATABASE_URL (Supabase transaction pooler, port 6543)
    // Built for serverless with connection pooling at infrastructure level
    const connectionString = process.env.DATABASE_URL;

    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is not set");
    }

    globalPool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false },
      
      // Reduced pool size for serverless - each serverless function instance
      // creates its own pool, so we keep this small
      max: 5, // Max 5 connections per serverless instance
      min: 0, // No minimum connections (serverless scales to zero)
      
      // Aggressive timeouts for serverless
      idleTimeoutMillis: 10000, // Close idle connections after 10s
      connectionTimeoutMillis: 5000, // 5s connection timeout
      
      // Serverless optimizations
      allowExitOnIdle: true, // Allow process to exit when connections idle
    });

    globalPool.on("error", (err) => {
      console.error("Unexpected DB pool error:", err.message);
      // Don't reset pool here - let it recover
    });

    // Graceful shutdown
    process.on("SIGINT", async () => {
      if (globalPool) {
        await globalPool.end();
        globalPool = null;
      }
    });
  }
  
  return globalPool;
}

export const db = {
  query: async (text: string, params?: any[]) => {
    const pool = getPool();
    try {
      const result = await pool.query(text, params);
      return result;
    } catch (err: any) {
      console.error("DB Query Error:", err.message, "Query:", text.substring(0, 100));
      throw err;
    }
  },
};

