from celery import Celery
from celery.schedules import crontab
from app.config import settings
import asyncio

celery_app = Celery(
    "pricecomp",
    broker=settings.redis_url,
    backend=settings.redis_url,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Africa/Johannesburg",
    enable_utc=True,
    beat_schedule={
        "scrape-popular-categories": {
            "task": "app.tasks.scrape_category",
            "schedule": crontab(minute=0, hour="*/4"),
            "args": ("electronics",),
        },
        "scrape-appliances": {
            "task": "app.tasks.scrape_category",
            "schedule": crontab(minute=30, hour="*/4"),
            "args": ("appliances",),
        },
    },
)


@celery_app.task(name="app.tasks.scrape_query")
def scrape_query(query: str, location: str | None = None, stores: list[str] | None = None):
    from app.scrapers import get_scraper, SCRAPER_REGISTRY

    store_slugs = stores or list(SCRAPER_REGISTRY.keys())
    results = []

    async def _run():
        for slug in store_slugs:
            scraper = get_scraper(slug)
            if not scraper:
                continue
            try:
                async with scraper:
                    store_results = await scraper.search(query, location)
                    results.extend(store_results)
            except Exception as e:
                print(f"Error scraping {slug}: {e}")

    asyncio.run(_run())
    return {"query": query, "count": len(results)}


@celery_app.task(name="app.tasks.scrape_category")
def scrape_category(category: str):
    queries_by_category = {
        "electronics": ["laptop", "smartphone", "tablet", "headphones", "monitor", "keyboard"],
        "appliances": ["microwave", "fridge", "washing machine", "kettle", "toaster", "blender"],
        "groceries": ["milk", "bread", "rice", "coffee"],
    }
    queries = queries_by_category.get(category, [])
    total = 0
    for query in queries:
        result = scrape_query(query)
        total += result["count"]
    return {"category": category, "total_products": total}
