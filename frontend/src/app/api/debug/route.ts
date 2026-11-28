import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const result = await db.query("SELECT COUNT(*) as count FROM concerns");
    const users = await db.query("SELECT email, role FROM users LIMIT 5");
    return NextResponse.json({
      status: "connected",
      concernCount: result.rows[0].count,
      users: users.rows,
      env: {
        DATABASE_URL: process.env.DATABASE_URL ? "SET" : "MISSING",
        DIRECT_URL: process.env.DIRECT_URL ? "SET" : "MISSING",
      },
    });
  } catch (err: any) {
    return NextResponse.json({
      status: "error",
      error: err.message,
      env: {
        DATABASE_URL: process.env.DATABASE_URL ? "SET" : "MISSING",
        DIRECT_URL: process.env.DIRECT_URL ? "SET" : "MISSING",
      },
    });
  }
}
