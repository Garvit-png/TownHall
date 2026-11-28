import { NextResponse } from "next/server";
import { Pool } from "pg";

export async function GET() {
  const pool = new Pool({
    connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 1,
  });

  try {
    // Test connection
    const result = await pool.query("SELECT COUNT(*) FROM users");
    const users = await pool.query("SELECT email, name, role, created_at FROM users ORDER BY created_at DESC LIMIT 10");

    return NextResponse.json({
      status: "connected",
      userCount: result.rows[0].count,
      users: users.rows,
      DATABASE_URL: process.env.DATABASE_URL ? "SET" : "MISSING",
      DIRECT_URL: process.env.DIRECT_URL ? "SET" : "MISSING",
    });
  } catch (err: any) {
    return NextResponse.json({
      status: "error",
      error: err.message,
      DATABASE_URL: process.env.DATABASE_URL ? "SET" : "MISSING",
      DIRECT_URL: process.env.DIRECT_URL ? "SET" : "MISSING",
    });
  } finally {
    await pool.end();
  }
}
