"use client";

import Link from "next/link";
import { SearchBar } from "./SearchBar";
import { MapPin } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/95 backdrop-blur supports-[backdrop-filter]:bg-[var(--background)]/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-xl font-bold">
          <span className="text-[var(--primary)]">Price</span>Comp
        </Link>

        <div className="hidden flex-1 max-w-xl md:block">
          <SearchBar />
        </div>

        <nav className="flex items-center gap-4">
          <Link
            href="/deals"
            className="text-sm font-medium text-[var(--muted-foreground)] transition hover:text-[var(--foreground)]"
          >
            Deals
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1 text-sm text-[var(--muted-foreground)]"
          >
            <MapPin className="h-4 w-4" />
            <span className="hidden sm:inline">SA</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
