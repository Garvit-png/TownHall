import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

const COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours

// GET - Fetch all concerns from DB
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "votes";
  const filter = searchParams.get("filter") || "all";
  const userEmail = searchParams.get("userEmail") || "";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "5");
  const offset = (page - 1) * limit;

  try {
    let query = `
      SELECT
        c.id, c.title, c.description, c.category, c.status,
        c.vote_count, c.comment_count, c.proposed_solution,
        c.created_at, c.updated_at,
        CASE WHEN v.user_email IS NOT NULL THEN true ELSE false END as has_voted
      FROM concerns c
      LEFT JOIN votes v ON v.concern_id = c.id AND v.user_email = $1
      WHERE 1=1
    `;
    const params: any[] = [userEmail];
    let idx = 2;

    // Search
    if (search) {
      query += ` AND (c.title ILIKE $${idx} OR c.description ILIKE $${idx})`;
      params.push(`%${search}%`);
      idx++;
    }

    // Category
    if (category !== "all") {
      query += ` AND c.category = $${idx}`;
      params.push(category);
      idx++;
    }

    // Filter
    if (filter === "resolved") {
      query += ` AND c.status = 'RESOLVED'`;
    } else if (filter === "pending") {
      query += ` AND c.status = 'OPEN'`;
    } else if (filter === "trending") {
      query += ` AND c.vote_count > 10`;
    }

    // Sort
    if (sort === "votes") query += ` ORDER BY c.vote_count DESC, c.created_at DESC`;
    else if (sort === "recent") query += ` ORDER BY c.created_at DESC`;
    else if (sort === "oldest") query += ` ORDER BY c.created_at ASC`;
    else if (sort === "comments") query += ` ORDER BY c.comment_count DESC, c.created_at DESC`;
    else query += ` ORDER BY c.vote_count DESC`;

    // Get total count for pagination (without JOIN to avoid duplicates)
    let countQuery = `SELECT COUNT(DISTINCT c.id) FROM concerns c WHERE 1=1`;
    const countParams: any[] = [];
    let countIdx = 1;
    
    // Add same filters to count query
    if (search) {
      countQuery += ` AND (c.title ILIKE $${countIdx} OR c.description ILIKE $${countIdx})`;
      countParams.push(`%${search}%`);
      countIdx++;
    }
    if (category !== "all") {
      countQuery += ` AND c.category = $${countIdx}`;
      countParams.push(category);
      countIdx++;
    }
    if (filter === "resolved") {
      countQuery += ` AND c.status = 'RESOLVED'`;
    } else if (filter === "pending") {
      countQuery += ` AND c.status = 'OPEN'`;
    } else if (filter === "trending") {
      countQuery += ` AND c.vote_count > 10`;
    }
    
    const countResult = await db.query(countQuery, countParams);
    const totalCount = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(totalCount / limit);

    // Add pagination
    query += ` LIMIT $${idx} OFFSET $${idx + 1}`;
    params.push(limit, offset);

    const result = await db.query(query, params);

    return NextResponse.json(
      { 
        success: true, 
        data: result.rows,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages,
        }
      },
      {
        headers: {
          // Cache for 30 seconds on CDN, but always revalidate
          // This means: serve cached version but check for updates every 30s
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err: any) {
    console.error("GET /api/concerns error:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST - Create new concern
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ success: false, error: "Sign in to post a concern." }, { status: 401 });
    }

    const userEmail = session.user.email;

    // Rate limit: check last post time
    const lastPost = await db.query(
      `SELECT created_at FROM concerns WHERE author_email = $1 ORDER BY created_at DESC LIMIT 1`,
      [userEmail]
    );
    if (lastPost.rows.length > 0) {
      const lastTime = new Date(lastPost.rows[0].created_at).getTime();
      if (Date.now() - lastTime < COOLDOWN_MS) {
        const remaining = Math.ceil((COOLDOWN_MS - (Date.now() - lastTime)) / (1000 * 60 * 60));
        return NextResponse.json(
          { success: false, error: `You can post another concern in ${remaining} hour(s).` },
          { status: 429 }
        );
      }
    }

    const { title, description, category, proposedSolution } = await req.json();

    // Sanitize inputs - strip HTML tags
    const sanitizedTitle = title?.trim().replace(/<[^>]*>/g, '');
    const sanitizedDescription = description?.trim().replace(/<[^>]*>/g, '');
    const sanitizedSolution = proposedSolution?.trim().replace(/<[^>]*>/g, '');

    // Validate
    if (!sanitizedTitle || sanitizedTitle.length < 10 || sanitizedTitle.length > 200)
      return NextResponse.json({ success: false, error: "Title must be 10-200 characters." }, { status: 400 });
    if (!sanitizedDescription || sanitizedDescription.length < 20 || sanitizedDescription.length > 2000)
      return NextResponse.json({ success: false, error: "Description must be 20-2000 characters." }, { status: 400 });
    if (!category)
      return NextResponse.json({ success: false, error: "Please select a category." }, { status: 400 });
    
    // Validate category against allowed list
    const allowedCategories = ["ADMINISTRATION", "INFRASTRUCTURE", "ACADEMICS", "HOSTEL", "FOOD", "TRANSPORT", "LIBRARY", "SPORTS", "EVENTS", "OTHER"];
    if (!allowedCategories.includes(category)) {
      return NextResponse.json({ success: false, error: "Invalid category." }, { status: 400 });
    }

    const result = await db.query(
      `INSERT INTO concerns (id, title, description, category, author_email, status, vote_count, comment_count, proposed_solution)
       VALUES (gen_random_uuid()::TEXT, $1, $2, $3, $4, 'OPEN', 0, 0, $5)
       RETURNING *`,
      [sanitizedTitle, sanitizedDescription, category, userEmail, sanitizedSolution || null]
    );

    return NextResponse.json({ success: true, data: result.rows[0] }, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/concerns error:", err);
    return NextResponse.json({ success: false, error: err.message || "Something went wrong." }, { status: 500 });
  }
}
