import { prisma } from "@/lib/db";
import { ProductCard } from "@/components/ProductCard";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DealsPage() {
  const listings = await prisma.productListing.findMany({
    where: {
      isInStock: true,
      originalPrice: { not: null },
    },
    include: {
      product: {
        include: {
          listings: {
            include: { store: true },
            where: { isInStock: true },
            orderBy: { price: "asc" },
          },
        },
      },
      store: true,
    },
    orderBy: { price: "asc" },
    take: 100,
  });

  const deals = listings
    .filter((l) => l.originalPrice !== null && l.originalPrice! > l.price)
    .map((l) => ({
      ...l.product,
      listings: l.product.listings,
      discount: Math.round(((l.originalPrice! - l.price) / l.originalPrice!) * 100),
    }))
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 24);

  return (
    <div>
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold">Best Deals</h1>
        <p className="mt-2 text-[var(--muted-foreground)]">
          Biggest discounts across South African stores right now
        </p>
      </div>

      {deals.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg text-[var(--muted-foreground)]">
            No deals found yet. Check back soon as we scrape more stores!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {deals.map((deal) => (
            <ProductCard key={deal.id} {...deal} />
          ))}
        </div>
      )}
    </div>
  );
}
