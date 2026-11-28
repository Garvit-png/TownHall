import { Pool } from "pg";

// Singleton pool for the app
let pool: Pool;

function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
      max: 10,
    });
  }
  return pool;
}

export const db = {
  query: (text: string, params?: any[]) => getPool().query(text, params),
};
