from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import asyncio
import time
import httpx

from app.models import ScrapeRequest, ScrapeResponse, ProductResult
from app.scrapers import get_scraper, get_all_scrapers, SCRAPER_REGISTRY
from app.matcher import group_products
from app.rate_limiter import rate_limiter

app = FastAPI(title="PriceComp Scraper API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

NEXTJS_API_URL = "http://web:3000/api/sync"


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.get("/stores")
async def list_stores():
    return {"stores": list(SCRAPER_REGISTRY.keys())}


@app.post("/scrape", response_model=ScrapeResponse)
async def scrape(request: ScrapeRequest):
    start = time.time()
    store_slugs = request.stores or list(SCRAPER_REGISTRY.keys())
    all_results: list[ProductResult] = []

    for slug in store_slugs:
        scraper = get_scraper(slug)
        if not scraper:
            continue

        try:
            await rate_limiter.wait(slug)
            async with scraper:
                results = await scraper.search(request.query, request.location)
                all_results.extend(results)
        except Exception as e:
            print(f"Error scraping {slug}: {e}")

    duration = time.time() - start

    if all_results:
        try:
            async with httpx.AsyncClient(timeout=10.0) as client:
                sync_payload = {
                    "query": request.query,
                    "results": [r.model_dump() for r in all_results],
                }
                await client.post(NEXTJS_API_URL, json=sync_payload)
                print(f"Synced {len(all_results)} results to DB")
        except Exception as e:
            print(f"Failed to sync results to DB: {e}")

    return ScrapeResponse(
        query=request.query,
        results=all_results,
        stores_searched=store_slugs,
        duration_seconds=round(duration, 2),
    )


@app.post("/scrape/{store_slug}")
async def scrape_store(store_slug: str, query: str, location: str | None = None):
    scraper = get_scraper(store_slug)
    if not scraper:
        raise HTTPException(status_code=404, detail=f"Unknown store: {store_slug}")

    try:
        async with scraper:
            results = await scraper.search(query, location)
        return {"store": store_slug, "query": query, "count": len(results), "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
