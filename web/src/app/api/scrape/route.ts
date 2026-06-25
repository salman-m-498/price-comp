import { NextRequest, NextResponse } from "next/server";
import { triggerScrape } from "@/lib/scraper-client";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { query, location, stores } = body;

  if (!query) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  const result = await triggerScrape(query, location, stores);

  if (!result) {
    return NextResponse.json(
      { error: "Scraper service unavailable" },
      { status: 503 }
    );
  }

  return NextResponse.json(result);
}
