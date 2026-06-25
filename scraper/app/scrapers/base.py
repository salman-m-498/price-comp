import httpx
import asyncio
from abc import ABC, abstractmethod
from app.config import settings
from app.models import ProductResult, ProductDetail


class BaseScraper(ABC):
    store_name: str = ""
    store_slug: str = ""
    base_url: str = ""

    def __init__(self):
        self._client: httpx.AsyncClient | None = None

    @property
    def client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            headers = {
                "User-Agent": settings.scraper_user_agent,
                "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
                "Accept-Language": "en-ZA,en;q=0.9",
            }
            proxy = settings.proxy_url if settings.proxy_url else None
            self._client = httpx.AsyncClient(
                headers=headers,
                timeout=settings.request_timeout,
                follow_redirects=True,
                proxy=proxy,
            )
        return self._client

    @abstractmethod
    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        pass

    @abstractmethod
    async def get_product_details(self, url: str) -> ProductDetail:
        pass

    async def close(self):
        if self._client and not self._client.is_closed:
            await self._client.aclose()

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        await self.close()

    def _rate_limit(self):
        return asyncio.sleep(settings.rate_limit_delay)
