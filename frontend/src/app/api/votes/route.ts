import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX_VOTES_PER_HOUR = 50;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Sign in to vote." }, { status: 401 });
    }

    const userEmail = session.user.email;
    const { concernId } = await req.json();

    if (!concernId)
      return NextResponse.json({ success: false, error: "Concern ID required." }, { status: 400 });

    // Rate limit: 50 votes per hour
    const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const recentVotes = await db.query(
      `SELECT COUNT(*) FROM votes WHERE user_email = $1 AND created_at > $2`,
      [userEmail, hourAgo]
    );
    if (parseInt(recentVotes.rows[0].count) >= MAX_VOTES_PER_HOUR) {
      return NextResponse.json({ success: false, error: "Vote limit reached. Try again in an hour." }, { status: 429 });
    }

    // Check if already voted
    const existing = await db.query(
      `SELECT id FROM votes WHERE user_email = $1 AND concern_id = $2`,
      [userEmail, concernId]
    );

    let hasVoted: boolean;
    let voteCount: number;

    if (existing.rows.length > 0) {
      // Unvote
      await db.query(`DELETE FROM votes WHERE user_email = $1 AND concern_id = $2`, [userEmail, concernId]);
      const updated = await db.query(
        `UPDATE concerns SET vote_count = vote_count - 1 WHERE id = $1 RETURNING vote_count`,
        [concernId]
      );
      hasVoted = false;
      voteCount = updated.rows[0]?.vote_count ?? 0;
    } else {
      // Vote
      await db.query(
        `INSERT INTO votes (id, user_email, concern_id) VALUES (gen_random_uuid()::TEXT, $1, $2)`,
        [userEmail, concernId]
      );
      const updated = await db.query(
        `UPDATE concerns SET vote_count = vote_count + 1 WHERE id = $1 RETURNING vote_count`,
        [concernId]
      );
      hasVoted = true;
      voteCount = updated.rows[0]?.vote_count ?? 0;
    }

    return NextResponse.json({ success: true, hasVoted, voteCount });
  } catch (err: any) {
    console.error("POST /api/votes error:", err);
    return NextResponse.json({ success: false, error: "Something went wrong." }, { status: 500 });
  }
}
