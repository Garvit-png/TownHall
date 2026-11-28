import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdminEmail } from "@/lib/auth";
import { db } from "@/lib/db";

// GET - Admin: fetch all concerns WITH author identity
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email || !isAdminEmail(session.user.email)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status") || "all";
  const category = searchParams.get("category") || "all";

  try {
    let query = `
      SELECT
        c.id, c.title, c.description, c.category, c.status,
        c.vote_count, c.comment_count, c.author_email,
        c.proposed_solution, c.created_at, c.updated_at,
        u.name as author_name, u.image as author_image
      FROM concerns c
      LEFT JOIN users u ON u.email = c.author_email
      WHERE 1=1
    `;
    const params: any[] = [];
    let idx = 1;

    if (status !== "all") {
      query += ` AND c.status = $${idx}`;
      params.push(status);
      idx++;
    }

    if (category !== "all") {
      query += ` AND c.category = $${idx}`;
      params.push(category);
      idx++;
    }

    query += ` ORDER BY c.created_at DESC`;

    const result = await db.query(query, params);

    // Stats
    const stats = await db.query(`
      SELECT
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'OPEN') as open,
        COUNT(*) FILTER (WHERE status = 'RESOLVED') as resolved,
        COUNT(*) FILTER (WHERE status = 'UNDER_REVIEW') as under_review,
        COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') as in_progress
      FROM concerns
    `);

    const userCount = await db.query(`SELECT COUNT(*) as count FROM users`);

    return NextResponse.json({
      success: true,
      data: result.rows,
      stats: {
        ...stats.rows[0],
        students: userCount.rows[0].count,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
