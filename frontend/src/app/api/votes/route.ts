import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// In-memory vote store (will be replaced with DB)
const votesMap = new Map<string, Set<string>>(); // concernId -> Set of userEmails
const voteRateLimit = new Map<string, number[]>(); // userId -> timestamps

const MAX_VOTES_PER_HOUR = 50;

// POST /api/votes - Toggle vote on a concern
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "Sign in to vote." },
        { status: 401 }
      );
    }

    const userId = session.user.email;
    const { concernId } = await req.json();

    if (!concernId) {
      return NextResponse.json(
        { success: false, error: "Concern ID required." },
        { status: 400 }
      );
    }

    // Rate limit: 50 votes per hour
    const now = Date.now();
    const userVotes = voteRateLimit.get(userId) || [];
    const recentVotes = userVotes.filter((t) => now - t < 60 * 60 * 1000);

    if (recentVotes.length >= MAX_VOTES_PER_HOUR) {
      return NextResponse.json(
        { success: false, error: "Vote limit reached. Try again in an hour." },
        { status: 429 }
      );
    }

    // Toggle vote
    if (!votesMap.has(concernId)) {
      votesMap.set(concernId, new Set());
    }
    const voters = votesMap.get(concernId)!;
    const hasVoted = voters.has(userId);

    if (hasVoted) {
      voters.delete(userId);
    } else {
      voters.add(userId);
      voteRateLimit.set(userId, [...recentVotes, now]);
    }

    return NextResponse.json({
      success: true,
      hasVoted: !hasVoted,
      voteCount: voters.size,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Something went wrong." },
      { status: 500 }
    );
  }
}

// GET /api/votes?concernId=xxx - Check if user voted
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const { searchParams } = new URL(req.url);
  const concernId = searchParams.get("concernId");

  if (!concernId) {
    return NextResponse.json({ success: false, error: "Concern ID required." }, { status: 400 });
  }

  const voters = votesMap.get(concernId) || new Set();
  const hasVoted = session?.user?.email ? voters.has(session.user.email) : false;

  return NextResponse.json({
    success: true,
    hasVoted,
    voteCount: voters.size,
  });
}
