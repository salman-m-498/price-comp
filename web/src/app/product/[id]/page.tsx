import { getProductById } from "@/lib/search";
import { PriceComparison } from "@/components/PriceComparison";
import { PriceHistoryChart } from "@/components/PriceHistoryChart";
import { formatPrice } from "@/lib/utils";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) notFound();

  const bestPrice =
    product.listings.length > 0
      ? Math.min(...product.listings.map((l) => l.price))
      : null;
  const bestListing = product.listings.find((l) => l.price === bestPrice);
  const worstPrice =
    product.listings.length > 0
      ? Math.max(...product.listings.map((l) => l.price))
      : null;
  const savings = bestPrice && worstPrice ? worstPrice - bestPrice : 0;

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-8 flex flex-col gap-6 sm:flex-row">
        <div className="flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)] sm:w-80">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain p-4"
            />
          ) : (
            <span className="text-6xl">📦</span>
          )}
        </div>

        <div className="flex-1">
          {product.brand && (
            <span className="text-sm font-medium text-[var(--muted-foreground)]">
              {product.brand}
            </span>
          )}
          <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{product.name}</h1>

          {product.modelNumber && (
            <p className="mt-1 text-sm text-[var(--muted-foreground)]">
              Model: {product.modelNumber}
            </p>
          )}

          {bestPrice !== null && (
            <div className="mt-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold">{formatPrice(bestPrice)}</span>
                {bestListing?.originalPrice && bestListing.originalPrice > bestPrice && (
                  <span className="text-lg text-[var(--muted-foreground)] line-through">
                    {formatPrice(bestListing.originalPrice)}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Best price from{" "}
                <span className="font-medium text-[var(--foreground)]">
                  {bestListing?.store.name}
                </span>
              </p>
              {savings > 0 && (
                <p className="mt-1 text-sm font-medium text-green-600">
                  Save up to {formatPrice(savings)} compared to the highest price
                </p>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="rounded bg-[var(--muted)] px-2 py-1">
              {product.listings.length} store{product.listings.length !== 1 ? "s" : ""} selling
            </span>
            {product.category && (
              <span className="rounded bg-[var(--muted)] px-2 py-1">{product.category}</span>
            )}
          </div>
        </div>
      </div>

      {product.description && (
        <div className="mb-8">
          <h2 className="mb-2 text-lg font-semibold">Description</h2>
          <p className="text-sm text-[var(--muted-foreground)]">{product.description}</p>
        </div>
      )}

      <div className="mb-8">
        <h2 className="mb-4 text-lg font-semibold">Price Comparison</h2>
        {product.listings.length > 0 ? (
          <PriceComparison
            listings={product.listings.map((l) => ({
              ...l,
              lastChecked: l.lastChecked.toISOString(),
            }))}
          />
        ) : (
          <p className="text-sm text-[var(--muted-foreground)]">
            No pricing data available yet. Prices are updated periodically.
          </p>
        )}
      </div>

      {product.priceHistory.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-4 text-lg font-semibold">Price History</h2>
          <PriceHistoryChart
            data={product.priceHistory.map((entry) => {
              const listing = product.listings.find((l) => l.storeId === entry.storeId);
              return {
                id: entry.id,
                price: entry.price,
                recordedAt: entry.recordedAt.toISOString(),
                storeId: entry.storeId,
                store: listing?.store
                  ? { name: listing.store.name, slug: listing.store.slug }
                  : undefined,
              };
            })}
          />
        </div>
      )}
    </div>
  );
}
