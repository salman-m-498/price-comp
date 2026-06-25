import { formatPrice } from "@/lib/utils";
import { StoreBadge } from "./StoreBadge";

interface Listing {
  id: string;
  price: number;
  originalPrice: number | null;
  deliveryFee: number | null;
  isInStock: boolean;
  rating: number | null;
  reviewCount: number | null;
  url: string;
  store: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
}

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  brand: string | null;
  category: string | null;
  imageUrl: string | null;
  listings: Listing[];
}

export function ProductCard({ id, name, slug, brand, imageUrl, listings }: ProductCardProps) {
  const bestPrice = listings.length > 0 ? Math.min(...listings.map((l) => l.price)) : null;
  const bestOriginal = listings.find((l) => l.price === bestPrice)?.originalPrice;
  const discount = bestOriginal && bestPrice ? Math.round(((bestOriginal - bestPrice) / bestOriginal) * 100) : 0;
  const storeCount = listings.length;

  return (
    <a
      href={`/product/${id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)] transition hover:border-[var(--primary)] hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-[var(--muted)]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-contain p-4 transition group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-[var(--muted-foreground)]">
            📦
          </div>
        )}
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded bg-[var(--destructive)] px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {brand && (
          <span className="text-xs font-medium text-[var(--muted-foreground)]">{brand}</span>
        )}
        <h3 className="mt-1 line-clamp-2 text-sm font-medium leading-tight group-hover:text-[var(--primary)]">
          {name}
        </h3>

        <div className="mt-auto pt-3">
          {bestPrice !== null ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-bold">{formatPrice(bestPrice)}</span>
                {bestOriginal && bestOriginal > bestPrice && (
                  <span className="text-xs text-[var(--muted-foreground)] line-through">
                    {formatPrice(bestOriginal)}
                  </span>
                )}
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                {listings.slice(0, 4).map((listing) => (
                  <StoreBadge
                    key={listing.id}
                    name={listing.store.name}
                    slug={listing.store.slug}
                    price={listing.price}
                    isBest={listing.price === bestPrice}
                  />
                ))}
                {storeCount > 4 && (
                  <span className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-xs text-[var(--muted-foreground)]">
                    +{storeCount - 4} more
                  </span>
                )}
              </div>
            </>
          ) : (
            <span className="text-sm text-[var(--muted-foreground)]">No prices available</span>
          )}
        </div>
      </div>
    </a>
  );
}
