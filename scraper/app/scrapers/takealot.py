from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from bs4 import BeautifulSoup
import json
import re


class TakealotScraper(BaseScraper):
    store_name = "Takealot"
    store_slug = "takealot"
    base_url = "https://www.takealot.com"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        try:
            url = f"{self.base_url}/rest/search-frontend?rows=20&query={query}&track=1"
            resp = await self.client.get(url)
            if resp.status_code != 200:
                return results

            data = resp.json()
            products = data.get("results", {}).get("products", [])

            for item in products:
                try:
                    price_info = item.get("prices", {})
                    price = price_info.get("price", 0)
                    if not price:
                        continue

                    results.append(ProductResult(
                        name=item.get("title", ""),
                        slug=slugify(item.get("title", "")),
                        brand=item.get("brand", None),
                        category=item.get("category_name", None),
                        model_number=item.get("sku", None),
                        image_url=item.get("image_url", None),
                        price=float(price),
                        original_price=float(price_info.get("was_price", 0)) or None,
                        url=f"{self.base_url}/{item.get('uri', '')}",
                        in_stock=item.get("stock_info", {}).get("in_stock", True),
                        rating=float(item.get("average_rating", 0)) or None,
                        review_count=item.get("review_count", None),
                        store_slug=self.store_slug,
                    ))
                except (ValueError, TypeError, KeyError):
                    continue

            await self._rate_limit()
        except Exception as e:
            print(f"[Takealot] Search error: {e}")

        return results

    async def get_product_details(self, url: str) -> ProductDetail:
        resp = await self.client.get(url)
        soup = BeautifulSoup(resp.text, "lxml")

        price_el = soup.select_one(".product-price .price")
        price = 0
        if price_el:
            price_text = re.sub(r"[^\d.]", "", price_el.get_text())
            price = float(price_text) if price_text else 0

        h1 = soup.select_one("h1")
        return ProductDetail(
            name=h1.get_text(strip=True) if h1 else "",
            price=price,
            in_stock="out of stock" not in soup.get_text().lower(),
        )
