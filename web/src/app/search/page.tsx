import { searchProducts } from "@/lib/search";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { LocationSelector } from "@/components/LocationSelector";
import { SearchControls } from "@/components/SearchControls";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{ q?: string; location?: string; category?: string; sort?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q || "";
  const location = params.location;
  const sort = params.sort || "price-asc";

  let products: any[] = [];
  let source = "db";
  let stale = false;

  if (query) {
    const result = await searchProducts(query, location);
    products = result.products;
    source = result.source;
    stale = result.stale || false;

    if (sort === "price-asc") {
      products.sort((a, b) => {
        const aPrice = a.listings[0]?.price ?? Infinity;
        const bPrice = b.listings[0]?.price ?? Infinity;
        return aPrice - bPrice;
      });
    } else if (sort === "price-desc") {
      products.sort((a, b) => {
        const aPrice = a.listings[0]?.price ?? 0;
        const bPrice = b.listings[0]?.price ?? 0;
        return bPrice - aPrice;
      });
    } else if (sort === "rating") {
      products.sort((a, b) => {
        const aRating = a.listings[0]?.rating ?? 0;
        const bRating = b.listings[0]?.rating ?? 0;
        return bRating - aRating;
      });
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchBar />
        </div>
        <div className="w-full sm:w-48">
          <LocationSelector />
        </div>
        <select
          defaultValue={sort}
          className="h-9 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 text-sm text-[var(--foreground)]"
        >
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Best Rated</option>
        </select>
      </div>

      {query && (
        <SearchControls
          query={query}
          location={location}
          resultCount={products.length}
          source={source}
          stale={stale}
        />
      )}

      {!query ? (
        <div className="py-16 text-center">
          <p className="text-lg text-[var(--muted-foreground)]">
            Search for a product to compare prices across South African stores
          </p>
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-lg text-[var(--muted-foreground)]">
            No products found for &ldquo;{query}&rdquo;
          </p>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Try a different search term or check back later as we add more products
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} {...product} />
          ))}
        </div>
      )}
    </div>
  );
}
