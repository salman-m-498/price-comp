import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") || "";
  const location = searchParams.get("location") || undefined;

  if (!q.trim()) {
    return NextResponse.json({ products: [], query: q });
  }

  const { products, source } = await searchProducts(q, location);

  return NextResponse.json({
    products,
    query: q,
    location,
    source,
    count: products.length,
  });
}
