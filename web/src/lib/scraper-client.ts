const SCRAPER_API_URL = process.env.SCRAPER_API_URL || "http://localhost:8000";

interface ScrapeResult {
  name: string;
  slug: string;
  brand: string | null;
  category: string | null;
  model_number: string | null;
  image_url: string | null;
  description: string | null;
  price: number;
  original_price: number | null;
  delivery_fee: number | null;
  url: string;
  in_stock: boolean;
  rating: number | null;
  review_count: number | null;
  store_slug: string;
}

interface ScrapeResponse {
  query: string;
  results: ScrapeResult[];
  stores_searched: string[];
  duration_seconds: number;
}

export async function triggerScrape(
  query: string,
  location?: string,
  stores?: string[]
): Promise<ScrapeResponse | null> {
  try {
    const resp = await fetch(`${SCRAPER_API_URL}/scrape`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, location, stores }),
    });

    if (!resp.ok) {
      console.error(`Scraper API error: ${resp.status}`);
      return null;
    }

    return await resp.json();
  } catch (error) {
    console.error("Failed to reach scraper service:", error);
    return null;
  }
}

export async function triggerStoreScrape(
  storeSlug: string,
  query: string,
  location?: string
): Promise<{ results: ScrapeResult[] } | null> {
  try {
    const params = new URLSearchParams({ query });
    if (location) params.set("location", location);

    const resp = await fetch(`${SCRAPER_API_URL}/scrape/${storeSlug}?${params}`, {
      method: "POST",
    });

    if (!resp.ok) {
      console.error(`Scraper API error for ${storeSlug}: ${resp.status}`);
      return null;
    }

    return await resp.json();
  } catch (error) {
    console.error(`Failed to scrape ${storeSlug}:`, error);
    return null;
  }
}

export async function getAvailableStores(): Promise<string[]> {
  try {
    const resp = await fetch(`${SCRAPER_API_URL}/stores`);
    if (!resp.ok) return [];
    const data = await resp.json();
    return data.stores || [];
  } catch {
    return [];
  }
}

export async function checkScraperHealth(): Promise<boolean> {
  try {
    const resp = await fetch(`${SCRAPER_API_URL}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return resp.ok;
  } catch {
    return false;
  }
}
