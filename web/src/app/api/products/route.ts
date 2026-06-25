import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    const products = await prisma.product.findMany({
      include: {
        listings: {
          include: { store: true },
          where: { isInStock: true },
          orderBy: { price: "asc" },
        },
      },
      take: 50,
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ products });
  }

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      listings: {
        include: { store: true },
        orderBy: { price: "asc" },
      },
      priceHistory: {
        orderBy: { recordedAt: "asc" },
        take: 30,
      },
    },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
