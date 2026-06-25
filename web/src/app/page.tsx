import { SearchBar } from "@/components/SearchBar";
import { LocationSelector } from "@/components/LocationSelector";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

const CATEGORIES = [
  { name: "Electronics", icon: "💻", slug: "electronics" },
  { name: "Appliances", icon: "🏠", slug: "appliances" },
  { name: "Groceries", icon: "🛒", slug: "groceries" },
  { name: "Fashion", icon: "👕", slug: "fashion" },
  { name: "Home & Garden", icon: "🪴", slug: "home-garden" },
  { name: "Sports", icon: "⚽", slug: "sports" },
];

export default async function HomePage() {
  let storeCount = 0;
  try {
    storeCount = await prisma.store.count({ where: { isActive: true } });
  } catch {
    // DB not ready yet
  }

  return (
    <div className="flex flex-col items-center">
      <section className="w-full py-16 text-center sm:py-24">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Compare Prices Across
          <span className="block text-[var(--primary)]">South African Stores</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-[var(--muted-foreground)]">
          Find the best deals on products from {storeCount || "12"}+ popular retailers.
          Search once, compare everywhere.
        </p>

        <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <LocationSelector />
          </div>
          <div className="flex-[3]">
            <SearchBar large />
          </div>
        </div>
      </section>

      <section className="w-full py-12">
        <h2 className="mb-6 text-center text-xl font-semibold">Browse Categories</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <a
              key={cat.slug}
              href={`/search?category=${cat.slug}`}
              className="flex flex-col items-center gap-2 rounded-lg border border-[var(--border)] p-4 transition hover:border-[var(--primary)] hover:shadow-md"
            >
              <span className="text-3xl">{cat.icon}</span>
              <span className="text-sm font-medium">{cat.name}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="w-full py-12">
        <h2 className="mb-6 text-center text-xl font-semibold">Stores We Compare</h2>
        <div className="flex flex-wrap justify-center gap-4">
          {[
            "Takealot",
            "Makro",
            "Amazon.co.za",
            "Woolworths",
            "Incredible Connection",
            "Loot",
            "Game",
            "Checkers",
            "Bob Shop",
            "Evetech",
            "Superbalist",
            "Bash",
          ].map((store) => (
            <span
              key={store}
              className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--muted-foreground)]"
            >
              {store}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
