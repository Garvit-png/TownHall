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
    // Single optimized query with all data
    let query = `
      SELECT
        c.id, c.title, c.description, c.category, c.status,
        c.vote_count, c.comment_count, c.author_email,
        c.proposed_solution, c.created_at, c.updated_at,
        u.name as author_name, u.image as author_image,
        (SELECT COUNT(*) FROM concerns) as total_concerns,
        (SELECT COUNT(*) FILTER (WHERE status = 'OPEN') FROM concerns) as open_concerns,
        (SELECT COUNT(*) FILTER (WHERE status = 'RESOLVED') FROM concerns) as resolved_concerns,
        (SELECT COUNT(*) FILTER (WHERE status = 'UNDER_REVIEW') FROM concerns) as under_review_concerns,
        (SELECT COUNT(*) FILTER (WHERE status = 'IN_PROGRESS') FROM concerns) as in_progress_concerns,
        (SELECT COUNT(*) FROM users) as total_users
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

    query += ` ORDER BY c.created_at DESC LIMIT 50`;

    const result = await db.query(query, params);

    const stats = result.rows.length > 0 ? {
      total: result.rows[0].total_concerns,
      open: result.rows[0].open_concerns,
      resolved: result.rows[0].resolved_concerns,
      under_review: result.rows[0].under_review_concerns,
      in_progress: result.rows[0].in_progress_concerns,
      students: result.rows[0].total_users,
    } : { total: 0, open: 0, resolved: 0, under_review: 0, in_progress: 0, students: 0 };

    return NextResponse.json({
      success: true,
      data: result.rows,
      stats,
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
