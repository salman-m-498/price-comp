import { NextResponse } from "next/server";
import { getStores } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET() {
  const stores = await getStores();
  return NextResponse.json({ stores });
}
