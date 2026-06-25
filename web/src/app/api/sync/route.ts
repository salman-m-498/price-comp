import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { slugify } from "@/lib/utils";

interface SyncProduct {
  name: string;
  slug: string;
  brand: string | null;
  category: string | null;
  model_number: string | null;
  image_url: string | null;
  description: string | null;
  price: number;
  original_price: number | null;
  delivery_fee: number | null;
  url: string;
  in_stock: boolean;
  rating: number | null;
  review_count: number | null;
  store_slug: string;
}

interface SyncRequest {
  query: string;
  results: SyncProduct[];
}

export async function POST(request: NextRequest) {
  try {
    const body: SyncRequest = await request.json();
    const { results } = body;

    if (!results || !Array.isArray(results) || results.length === 0) {
      return NextResponse.json({ synced: 0, message: "No results to sync" });
    }

    let synced = 0;
    const productIds: string[] = [];

    for (const result of results) {
      try {
        const store = await prisma.store.findUnique({
          where: { slug: result.store_slug },
        });

        if (!store) {
          console.warn(`Store not found: ${result.store_slug}`);
          continue;
        }

        let product = await prisma.product.findFirst({
          where: {
            OR: [
              { slug: result.slug },
              {
                AND: [
                  { brand: result.brand },
                  { modelNumber: result.model_number },
                ],
              },
            ],
          },
        });

        if (!product) {
          product = await prisma.product.create({
            data: {
              name: result.name,
              slug: result.slug,
              brand: result.brand,
              category: result.category,
              modelNumber: result.model_number,
              imageUrl: result.image_url,
              description: result.description,
            },
          });
        }

        productIds.push(product.id);

        await prisma.productListing.upsert({
          where: {
            productId_storeId: {
              productId: product.id,
              storeId: store.id,
            },
          },
          update: {
            price: result.price,
            originalPrice: result.original_price,
            deliveryFee: result.delivery_fee,
            url: result.url,
            isInStock: result.in_stock,
            rating: result.rating,
            reviewCount: result.review_count,
            lastChecked: new Date(),
          },
          create: {
            productId: product.id,
            storeId: store.id,
            price: result.price,
            originalPrice: result.original_price,
            deliveryFee: result.delivery_fee,
            url: result.url,
            isInStock: result.in_stock,
            rating: result.rating,
            reviewCount: result.review_count,
          },
        });

        await prisma.priceHistory.create({
          data: {
            productId: product.id,
            storeId: store.id,
            price: result.price,
          },
        });

        synced++;
      } catch (err) {
        console.error(`Error syncing product: ${result.name}`, err);
      }
    }

    await prisma.searchCache.create({
      data: {
        query: body.query,
        results: productIds,
      },
    });

    return NextResponse.json({ synced, total: results.length, productIds });
  } catch (error) {
    console.error("Sync error:", error);
    return NextResponse.json(
      { error: "Failed to sync results" },
      { status: 500 }
    );
  }
}
