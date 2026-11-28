import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  const userEmail = session?.user?.email || "";
  const { id } = await params;
  try {
    const result = await db.query(
      `SELECT
        c.id, c.title, c.description, c.category, c.status,
        c.vote_count, c.comment_count, c.proposed_solution,
        c.created_at, c.updated_at,
        CASE WHEN v.user_email IS NOT NULL THEN true ELSE false END as has_voted
       FROM concerns c
       LEFT JOIN votes v ON v.concern_id = c.id AND v.user_email = $1
       WHERE c.id = $2`,
      [userEmail, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ success: false, error: "Concern not found." }, { status: 404 });
    }

    return NextResponse.json(
      { success: true, data: result.rows[0] },
      {
        headers: {
          // Cache individual concern for 60 seconds
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      }
    );
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
