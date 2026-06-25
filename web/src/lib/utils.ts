import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
  }).format(price);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export const LOCATIONS = [
  { name: "Johannesburg", slug: "jhb" },
  { name: "Cape Town", slug: "cpt" },
  { name: "Durban", slug: "dbn" },
  { name: "Pretoria", slug: "pta" },
  { name: "Bloemfontein", slug: "bfm" },
  { name: "Port Elizabeth", slug: "pe" },
  { name: "East London", slug: "el" },
  { name: "Polokwane", slug: "pkwane" },
  { name: "Nelspruit", slug: "nelspruit" },
  { name: "Kimberley", slug: "kimberley" },
] as const;
