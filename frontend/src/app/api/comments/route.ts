import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions, isAdminEmail } from "@/lib/auth";
import { db } from "@/lib/db";

const RATE_LIMIT_MINUTES = 20;

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const concernId = searchParams.get("concernId");

    if (!concernId) {
      return NextResponse.json({ success: false, error: "concernId required" }, { status: 400 });
    }

    const session = await getServerSession(authOptions);
    const adminEmails = process.env.ADMIN_EMAILS?.split(",").map(e => e.trim()) || [];

    const result = await db.query(
      `SELECT c.id, c.concern_id, c.user_email, c.content, c.created_at,
              u.name as user_name
       FROM comments c
       LEFT JOIN users u ON u.email = c.user_email
       WHERE c.concern_id = $1
       ORDER BY 
         CASE WHEN c.user_email = ANY($2::text[]) THEN 0 ELSE 1 END,
         c.created_at DESC`,
      [concernId, adminEmails]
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

    // Sanitize content - strip HTML tags and limit length
    const sanitized = content.trim().replace(/<[^>]*>/g, '').substring(0, 500);

    if (sanitized.length === 0) {
      return NextResponse.json({ success: false, error: "Comment cannot be empty" }, { status: 400 });
    }

    // Check rate limit (20 minutes between comments for non-admins)
    const isAdmin = isAdminEmail(session.user.email);
    
    if (!isAdmin) {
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
      [concernId, session.user.email, sanitized]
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
