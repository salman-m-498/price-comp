import { formatPrice } from "@/lib/utils";

interface StoreBadgeProps {
  name: string;
  slug: string;
  price: number;
  isBest?: boolean;
}

const STORE_COLORS: Record<string, string> = {
  takealot: "bg-blue-100 text-blue-800",
  makro: "bg-red-100 text-red-800",
  amazon: "bg-orange-100 text-orange-800",
  woolworths: "bg-gray-100 text-gray-800",
  "incredible-connection": "bg-purple-100 text-purple-800",
  loot: "bg-green-100 text-green-800",
  game: "bg-yellow-100 text-yellow-800",
  checkers: "bg-emerald-100 text-emerald-800",
  bobshop: "bg-teal-100 text-teal-800",
  evetech: "bg-indigo-100 text-indigo-800",
  superbalist: "bg-pink-100 text-pink-800",
  bash: "bg-cyan-100 text-cyan-800",
};

export function StoreBadge({ name, slug, price, isBest }: StoreBadgeProps) {
  const colorClass = STORE_COLORS[slug] || "bg-gray-100 text-gray-800";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium ${colorClass} ${
        isBest ? "ring-2 ring-[var(--primary)]" : ""
      }`}
    >
      {name}: {formatPrice(price)}
      {isBest && " ⭐"}
    </span>
  );
}
