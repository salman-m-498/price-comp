from playwright.async_api import async_playwright, Page, Browser
from abc import abstractmethod
from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
import asyncio


class PlaywrightBaseScraper(BaseScraper):
    """Base class for scrapers that need Playwright (JavaScript rendering)"""
    
    async def _launch_browser(self, playwright):
        """Launch browser with common settings"""
        browser = await playwright.chromium.launch(
            headless=True,
            args=['--no-sandbox', '--disable-setuid-sandbox']
        )
        context = await browser.new_context(
            user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            viewport={'width': 1920, 'height': 1080}
        )
        page = await context.new_page()
        return browser, context, page
    
    async def _safe_goto(self, page: Page, url: str, wait_until: str = 'domcontentloaded'):
        """Safely navigate to URL with error handling"""
        try:
            await page.goto(url, wait_until=wait_until, timeout=30000)
            await page.wait_for_timeout(2000)
            return True
        except Exception as e:
            print(f"[{self.store_name}] Navigation error: {e}")
            return False
    
    async def _extract_products(self, page: Page) -> list[dict]:
        """Extract product data from page - must be implemented by subclasses"""
        raise NotImplementedError("Subclasses must implement _extract_products")
    
    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        """Common search implementation using Playwright"""
        results = []
        
        try:
            async with async_playwright() as p:
                browser, context, page = await self._launch_browser(p)
                
                try:
                    # Navigate to search page
                    search_url = self._build_search_url(query)
                    if not await self._safe_goto(page, search_url):
                        return results
                    
                    # Wait for products to load
                    await self._wait_for_products(page)
                    
                    # Extract products
                    products_data = await self._extract_products(page)
                    
                    # Convert to ProductResult objects
                    for product_data in products_data:
                        try:
                            result = self._parse_product(product_data)
                            if result:
                                results.append(result)
                        except Exception as e:
                            print(f"[{self.store_name}] Error parsing product: {e}")
                            continue
                
                finally:
                    await browser.close()
                    
        except Exception as e:
            print(f"[{self.store_name}] Search error: {e}")
        
        await self._rate_limit()
        return results
    
    @abstractmethod
    def _build_search_url(self, query: str) -> str:
        """Build search URL for the store"""
        pass
    
    @abstractmethod
    async def _wait_for_products(self, page: Page):
        """Wait for products to load on the page"""
        pass
    
    @abstractmethod
    def _parse_product(self, data: dict) -> ProductResult | None:
        """Parse product data dict into ProductResult"""
        pass
    
    async def get_product_details(self, url: str) -> ProductDetail:
        """Get product details - basic implementation"""
        return ProductDetail(
            name="",
            price=0,
            in_stock=False
        )
