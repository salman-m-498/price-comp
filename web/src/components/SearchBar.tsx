"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

export function SearchBar({ large = false }: { large?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <Search
        className={`absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)] ${
          large ? "h-5 w-5" : "h-4 w-4"
        }`}
      />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search for products... (e.g. microwave, Samsung TV, Nike shoes)"
        className={`w-full rounded-lg border border-[var(--border)] bg-[var(--card)] pl-10 pr-4 text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20 ${
          large ? "h-12 text-base" : "h-9 text-sm"
        }`}
      />
    </form>
  );
}
