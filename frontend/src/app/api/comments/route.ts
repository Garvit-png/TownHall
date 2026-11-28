import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const ADMIN_EMAIL = "garvit.g25166@nst.rishihood.edu.in";
const RATE_LIMIT_MINUTES = 20;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const concernId = searchParams.get("concernId");

    if (!concernId) {
      return NextResponse.json({ success: false, error: "concernId required" }, { status: 400 });
    }

    const result = await db.query(
      `SELECT id, concern_id, user_email, content, created_at
       FROM comments
       WHERE concern_id = $1
       ORDER BY 
         CASE WHEN user_email = $2 THEN 0 ELSE 1 END,
         created_at DESC`,
      [concernId, ADMIN_EMAIL]
    );

    return NextResponse.json({ success: true, data: result.rows });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { concernId, content } = await req.json();

    if (!concernId || !content?.trim()) {
      return NextResponse.json({ success: false, error: "concernId and content required" }, { status: 400 });
    }

    if (content.trim().length > 500) {
      return NextResponse.json({ success: false, error: "Comment must be 500 characters or less" }, { status: 400 });
    }

    // Check rate limit (20 minutes between comments for non-admins)
    if (session.user.email !== ADMIN_EMAIL) {
      const lastComment = await db.query(
        `SELECT created_at FROM comments 
         WHERE user_email = $1 
         ORDER BY created_at DESC 
         LIMIT 1`,
        [session.user.email]
      );

      if (lastComment.rows.length > 0) {
        const lastCommentTime = new Date(lastComment.rows[0].created_at).getTime();
        const now = Date.now();
        const diffMinutes = (now - lastCommentTime) / (1000 * 60);

        if (diffMinutes < RATE_LIMIT_MINUTES) {
          const remainingMinutes = Math.ceil(RATE_LIMIT_MINUTES - diffMinutes);
          return NextResponse.json(
            { 
              success: false, 
              error: `Please wait ${remainingMinutes} more minute${remainingMinutes > 1 ? 's' : ''} before commenting again.` 
            },
            { status: 429 }
          );
        }
      }
    }

    // Insert comment
    const result = await db.query(
      `INSERT INTO comments (concern_id, user_email, content)
       VALUES ($1, $2, $3)
       RETURNING id, concern_id, user_email, content, created_at`,
      [concernId, session.user.email, content.trim()]
    );

    // Update comment count
    await db.query(
      `UPDATE concerns 
       SET comment_count = comment_count + 1 
       WHERE id = $1`,
      [concernId]
    );

    return NextResponse.json({ success: true, data: result.rows[0] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
