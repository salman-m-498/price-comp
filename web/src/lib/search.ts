import { prisma } from "./db";
import { redis, isRedisAvailable } from "./redis";
import { triggerScrape } from "./scraper-client";

const CACHE_TTL = 4 * 60 * 60;
const STALE_THRESHOLD = 6 * 60 * 60 * 1000;

export async function searchProducts(query: string, location?: string) {
  const cacheKey = `search:${query.toLowerCase()}:${location || "all"}`;

  if (isRedisAvailable() && redis) {
    try {
      const cached = await redis.get(cacheKey);
      if (cached) {
        const { productIds, timestamp } = JSON.parse(cached);
        const age = Date.now() - timestamp;

        const products = await prisma.product.findMany({
          where: { id: { in: productIds } },
          include: {
            listings: {
              include: { store: true },
              where: { isInStock: true },
              orderBy: { price: "asc" },
            },
          },
        });

        if (age < STALE_THRESHOLD) {
          return { products, source: "cache" as const, stale: false };
        } else {
          triggerBackgroundScrape(query, location);
          return { products, source: "cache" as const, stale: true };
        }
      }
    } catch (error) {
      console.error("Redis cache error:", error);
    }
  }

  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: query } },
        { brand: { contains: query } },
        { description: { contains: query } },
        { modelNumber: { contains: query } },
      ],
    },
    include: {
      listings: {
        include: { store: true },
        where: { isInStock: true },
        orderBy: { price: "asc" },
      },
    },
    take: 50,
  });

  if (products.length > 0) {
    const hasRecentListings = products.some((p) =>
      p.listings.some((l) => Date.now() - l.lastChecked.getTime() < STALE_THRESHOLD)
    );

    if (!hasRecentListings) {
      triggerBackgroundScrape(query, location);
    }
  } else {
    triggerBackgroundScrape(query, location);
  }

  if (isRedisAvailable() && redis) {
    try {
      const productIds = products.map((p) => p.id);
      await redis.set(
        cacheKey,
        JSON.stringify({ productIds, timestamp: Date.now() }),
        "EX",
        CACHE_TTL
      );
    } catch (error) {
      console.error("Redis set error:", error);
    }
  }

  return { products, source: "db" as const, stale: products.length === 0 };
}

function triggerBackgroundScrape(query: string, location?: string) {
  setImmediate(async () => {
    try {
      console.log(`[Background] Triggering scrape for: ${query}`);
      await triggerScrape(query, location);
      console.log(`[Background] Scrape completed for: ${query}`);
    } catch (error) {
      console.error(`[Background] Scrape failed for ${query}:`, error);
    }
  });
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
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
}

export async function getStores() {
  return prisma.store.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
  });
}
