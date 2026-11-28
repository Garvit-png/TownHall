import { NextResponse } from "next/server";

// Remove this file before going to production
export async function GET() {
  return NextResponse.json({ message: "Debug endpoint disabled" }, { status: 404 });
}
