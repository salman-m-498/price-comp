"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

interface SearchControlsProps {
  query: string;
  location?: string;
  resultCount: number;
  source: string;
  stale?: boolean;
}

export function SearchControls({ query, location, resultCount, source, stale }: SearchControlsProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  async function handleRefresh() {
    if (!query || refreshing) return;
    setRefreshing(true);

    try {
      const resp = await fetch("/api/scrape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, location }),
      });

      if (resp.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error("Refresh failed:", error);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <div className="mb-4 flex items-center justify-between text-sm text-[var(--muted-foreground)]">
      <div className="flex items-center gap-3">
        <span>
          {resultCount} result{resultCount !== 1 ? "s" : ""} for &ldquo;{query}&rdquo;
        </span>
        {source === "cache" && !stale && (
          <span className="text-xs">Cached results</span>
        )}
        {stale && (
          <span className="text-xs text-amber-600">Updating prices...</span>
        )}
      </div>
      {query && (
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-1 rounded border border-[var(--border)] px-2 py-1 text-xs transition hover:bg-[var(--muted)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
          {refreshing ? "Refreshing..." : "Refresh Prices"}
        </button>
      )}
    </div>
  );
}
