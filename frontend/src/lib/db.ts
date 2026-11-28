import { Pool } from "pg";

declare global {
  var _pgPool: Pool | undefined;
}

function getPool(): Pool {
  if (!global._pgPool) {
    const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;
    
    global._pgPool = new Pool({
      connectionString,
      ssl: process.env.NODE_ENV === "production" 
        ? { rejectUnauthorized: false }
        : false,
      max: 3,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    global._pgPool.on("error", (err) => {
      console.error("Unexpected DB pool error:", err);
    });
  }
  return global._pgPool;
}

export const db = {
  query: async (text: string, params?: any[]) => {
    const pool = getPool();
    try {
      return await pool.query(text, params);
    } catch (err: any) {
      console.error("DB Query Error:", err.message, "\nQuery:", text);
      throw err;
    }
  },
};
