"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { LOCATIONS } from "@/lib/utils";

export function LocationSelector() {
  const [location, setLocation] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("pricecomp-location") || "";
    }
    return "";
  });

  function handleChange(value: string) {
    setLocation(value);
    if (typeof window !== "undefined") {
      localStorage.setItem("pricecomp-location", value);
    }
  }

  return (
    <div className="relative">
      <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
      <select
        value={location}
        onChange={(e) => handleChange(e.target.value)}
        className="h-12 w-full appearance-none rounded-lg border border-[var(--border)] bg-[var(--card)] pl-10 pr-4 text-sm text-[var(--foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-2 focus:ring-[var(--ring)]/20"
      >
        <option value="">All Locations</option>
        {LOCATIONS.map((loc) => (
          <option key={loc.slug} value={loc.slug}>
            {loc.name}
          </option>
        ))}
      </select>
    </div>
  );
}
