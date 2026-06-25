"use client";

import { formatPrice } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface PriceHistoryEntry {
  id: string;
  price: number;
  recordedAt: string;
  storeId: string;
  store?: {
    name: string;
    slug: string;
  };
}

interface PriceHistoryChartProps {
  data: PriceHistoryEntry[];
}

const STORE_COLORS: Record<string, string> = {
  takealot: "#1a56db",
  makro: "#dc2626",
  amazon: "#f97316",
  woolworths: "#374151",
  "incredible-connection": "#7c3aed",
  loot: "#16a34a",
  game: "#ca8a04",
  checkers: "#059669",
  bobshop: "#0d9488",
  evetech: "#4f46e5",
};

export function PriceHistoryChart({ data }: PriceHistoryChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-lg border border-[var(--border)] p-8 text-center text-[var(--muted-foreground)]">
        No price history available yet
      </div>
    );
  }

  const groupedByStore: Record<string, PriceHistoryEntry[]> = {};
  data.forEach((entry) => {
    const storeKey = entry.store?.slug || entry.storeId;
    if (!groupedByStore[storeKey]) {
      groupedByStore[storeKey] = [];
    }
    groupedByStore[storeKey].push(entry);
  });

  const allDates = Array.from(new Set(data.map((d) => d.recordedAt))).sort();

  const chartData = allDates.map((date) => {
    const point: Record<string, any> = { date: new Date(date).toLocaleDateString("en-ZA") };
    Object.entries(groupedByStore).forEach(([storeSlug, entries]) => {
      const entry = entries.find((e) => e.recordedAt === date);
      if (entry) {
        point[storeSlug] = entry.price;
      }
    });
    return point;
  });

  const storeSlugs = Object.keys(groupedByStore);

  return (
    <div className="rounded-lg border border-[var(--border)] p-4">
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" stroke="var(--muted-foreground)" fontSize={12} />
          <YAxis
            stroke="var(--muted-foreground)"
            fontSize={12}
            tickFormatter={(value) => formatPrice(value)}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
            }}
            formatter={(value: number) => [formatPrice(value), ""]}
          />
          <Legend />
          {storeSlugs.map((storeSlug) => (
            <Line
              key={storeSlug}
              type="monotone"
              dataKey={storeSlug}
              stroke={STORE_COLORS[storeSlug] || "#6b7280"}
              strokeWidth={2}
              dot={{ r: 3 }}
              name={groupedByStore[storeSlug][0]?.store?.name || storeSlug}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
