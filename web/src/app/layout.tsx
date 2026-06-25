import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/Header";

export const metadata: Metadata = {
  title: "PriceComp - Compare Prices Across South African Stores",
  description:
    "Compare prices on products from Takealot, Makro, Amazon.co.za, Woolworths, Incredible Connection, and more South African retailers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased">
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
        <footer className="border-t border-[var(--border)] py-8 text-center text-sm text-[var(--muted-foreground)]">
          <div className="mx-auto max-w-7xl px-4">
            <p>PriceComp &copy; {new Date().getFullYear()} &mdash; Compare prices across South African stores</p>
            <p className="mt-1">Prices are in ZAR and may differ from in-store prices. Always verify before purchasing.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
