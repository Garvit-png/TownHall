import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET - Fetch concerns grouped by status for progress board
export async function GET() {
  try {
    // Fetch all concerns
    const result = await db.query(`
      SELECT
        id, title, description, category, status,
        vote_count, comment_count, created_at
      FROM concerns
      ORDER BY created_at DESC
    `);

    // Group by status
    const grouped = {
      pending: result.rows.filter((c: any) => c.status === "OPEN"),
      inProgress: result.rows.filter(
        (c: any) => c.status === "UNDER_REVIEW" || c.status === "IN_PROGRESS"
      ),
      resolved: result.rows.filter((c: any) => c.status === "RESOLVED"),
    };

    return NextResponse.json(
      { success: true, data: grouped },
      {
        headers: {
          // Cache for 30 seconds
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err: any) {
    console.error("GET /api/progress error:", err);
    return NextResponse.json(
      { success: false, error: err.message },
      { status: 500 }
    );
  }
}
