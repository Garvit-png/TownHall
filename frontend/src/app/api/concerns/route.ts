import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// In-memory store for now (will be replaced with DB)
let concerns: any[] = [
  {
    id: "1",
    title: "Campus should be 24x7",
    description: "24x7 campus can help learners in accessing amenities of university and help students do productive work, network, meet together.",
    category: "ADMINISTRATION",
    status: "OPEN",
    voteCount: 575,
    commentCount: 12,
    authorId: "user1",
    proposedSolution: "24x7 campus with genuine regulations.",
    resolvedAt: null,
    createdAt: new Date("2024-11-01").toISOString(),
    updatedAt: new Date("2024-11-01").toISOString(),
  },
  {
    id: "2",
    title: "Better food quality in mess",
    description: "The mess food quality has degraded significantly. Students are falling sick frequently.",
    category: "FOOD",
    status: "UNDER_REVIEW",
    voteCount: 432,
    commentCount: 8,
    authorId: "user2",
    proposedSolution: null,
    resolvedAt: null,
    createdAt: new Date("2024-11-05").toISOString(),
    updatedAt: new Date("2024-11-05").toISOString(),
  },
  {
    id: "3",
    title: "Library should stay open till midnight",
    description: "Many students need access to library resources during late night study sessions.",
    category: "LIBRARY",
    status: "IN_PROGRESS",
    voteCount: 310,
    commentCount: 5,
    authorId: "user3",
    proposedSolution: "Extend library hours to 12 AM on weekdays.",
    resolvedAt: null,
    createdAt: new Date("2024-11-10").toISOString(),
    updatedAt: new Date("2024-11-10").toISOString(),
  },
];

// Rate limit tracking (in-memory for now)
const rateLimitMap = new Map<string, number>();
const COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours

// GET - Fetch all concerns
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "votes";
  const filter = searchParams.get("filter") || "all";

  let filtered = [...concerns];

  // Search
  if (search) {
    filtered = filtered.filter(
      (c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase())
    );
  }

  // Category filter
  if (category !== "all") {
    filtered = filtered.filter((c) => c.category === category);
  }

  // Status filter
  if (filter === "resolved") filtered = filtered.filter((c) => c.status === "RESOLVED");
  if (filter === "pending") filtered = filtered.filter((c) => c.status === "OPEN");
  if (filter === "trending") filtered = filtered.filter((c) => c.voteCount > 200);

  // Sort
  if (sort === "votes") filtered.sort((a, b) => b.voteCount - a.voteCount);
  if (sort === "recent") filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  if (sort === "oldest") filtered.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  if (sort === "comments") filtered.sort((a, b) => b.commentCount - a.commentCount);

  return NextResponse.json({ success: true, data: filtered });
}

// POST - Create new concern
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, error: "You must be signed in to post a concern." },
        { status: 401 }
      );
    }

    // Rate limit check
    const userId = session.user.email;
    const lastPost = rateLimitMap.get(userId);
    if (lastPost && Date.now() - lastPost < COOLDOWN_MS) {
      const remaining = Math.ceil((COOLDOWN_MS - (Date.now() - lastPost)) / (1000 * 60 * 60));
      return NextResponse.json(
        { success: false, error: `You can post another concern in ${remaining} hour(s).` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { title, description, category } = body;

    // Validation
    if (!title || title.length < 10 || title.length > 200) {
      return NextResponse.json(
        { success: false, error: "Title must be between 10 and 200 characters." },
        { status: 400 }
      );
    }
    if (!description || description.length < 20 || description.length > 2000) {
      return NextResponse.json(
        { success: false, error: "Description must be between 20 and 2000 characters." },
        { status: 400 }
      );
    }
    if (!category) {
      return NextResponse.json(
        { success: false, error: "Please select a category." },
        { status: 400 }
      );
    }

    // Create concern
    const newConcern = {
      id: String(concerns.length + 1),
      title,
      description,
      category,
      status: "OPEN",
      voteCount: 0,
      commentCount: 0,
      authorId: userId,
      proposedSolution: null,
      resolvedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    concerns.unshift(newConcern);
    rateLimitMap.set(userId, Date.now());

    return NextResponse.json({ success: true, data: newConcern }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Something went wrong." },
      { status: 500 }
    );
  }
}
