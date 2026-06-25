"use client";

import { formatPrice } from "@/lib/utils";
import { ExternalLink, Star, Truck } from "lucide-react";

interface Listing {
  id: string;
  price: number;
  originalPrice: number | null;
  deliveryFee: number | null;
  isInStock: boolean;
  rating: number | null;
  reviewCount: number | null;
  url: string;
  lastChecked: string;
  store: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
  };
}

interface PriceComparisonProps {
  listings: Listing[];
}

export function PriceComparison({ listings }: PriceComparisonProps) {
  const bestPrice = listings.length > 0 ? Math.min(...listings.map((l) => l.price)) : null;

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border)]">
      <table className="w-full text-left text-sm">
        <thead className="bg-[var(--muted)]">
          <tr>
            <th className="px-4 py-3 font-medium">Store</th>
            <th className="px-4 py-3 font-medium">Price</th>
            <th className="px-4 py-3 font-medium">Delivery</th>
            <th className="px-4 py-3 font-medium">Rating</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)]">
          {listings.map((listing) => {
            const isBest = listing.price === bestPrice;
            return (
              <tr
                key={listing.id}
                className={`${isBest ? "bg-[var(--primary)]/5" : ""} transition hover:bg-[var(--muted)]`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{listing.store.name}</span>
                    {isBest && (
                      <span className="rounded bg-[var(--primary)] px-1.5 py-0.5 text-xs font-bold text-white">
                        BEST
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold">{formatPrice(listing.price)}</span>
                    {listing.originalPrice && listing.originalPrice > listing.price && (
                      <span className="text-xs text-[var(--muted-foreground)] line-through">
                        {formatPrice(listing.originalPrice)}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {listing.deliveryFee !== null && listing.deliveryFee > 0 ? (
                    <span className="flex items-center gap-1 text-[var(--muted-foreground)]">
                      <Truck className="h-3 w-3" />
                      {formatPrice(listing.deliveryFee)}
                    </span>
                  ) : listing.deliveryFee === 0 ? (
                    <span className="text-green-600">Free</span>
                  ) : (
                    <span className="text-[var(--muted-foreground)]">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {listing.rating ? (
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      {listing.rating.toFixed(1)}
                      {listing.reviewCount && (
                        <span className="text-xs text-[var(--muted-foreground)]">
                          ({listing.reviewCount})
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="text-[var(--muted-foreground)]">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {listing.isInStock ? (
                    <span className="text-green-600">In Stock</span>
                  ) : (
                    <span className="text-[var(--destructive)]">Out of Stock</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <a
                    href={listing.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-[var(--primary)] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[var(--primary)]/90"
                  >
                    Visit Store <ExternalLink className="h-3 w-3" />
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
