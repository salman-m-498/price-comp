from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from bs4 import BeautifulSoup
import re


class WoolworthsScraper(BaseScraper):
    store_name = "Woolworths"
    store_slug = "woolworths"
    base_url = "https://www.woolworths.co.za"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        try:
            url = f"{self.base_url}/rest/search?voyager=true&rows=20&sort=relevance&text={query}"
            resp = await self.client.get(url)
            if resp.status_code != 200:
                return results

            data = resp.json()
            products = data.get("results", [])

            for item in products:
                try:
                    price = item.get("price", 0)
                    if not price:
                        continue

                    results.append(ProductResult(
                        name=item.get("name", ""),
                        slug=slugify(item.get("name", "")),
                        brand=item.get("brand", None),
                        category=item.get("department", None),
                        image_url=item.get("imageUrls", {}).get("large", None),
                        price=float(price),
                        original_price=float(item.get("wasPrice", 0)) or None,
                        url=f"{self.base_url}/product/{item.get('url', '')}",
                        in_stock=item.get("inStock", True),
                        rating=float(item.get("averageRating", 0)) or None,
                        review_count=item.get("reviewCount", None),
                        store_slug=self.store_slug,
                    ))
                except (ValueError, TypeError, KeyError):
                    continue

            await self._rate_limit()
        except Exception as e:
            print(f"[Woolworths] Search error: {e}")

        return results

    async def get_product_details(self, url: str) -> ProductDetail:
        resp = await self.client.get(url)
        soup = BeautifulSoup(resp.text, "lxml")

        price_el = soup.select_one(".product-price, .price")
        price_text = re.sub(r"[^\d.]", "", price_el.get_text()) if price_el else ""
        price = float(price_text) if price_text else 0

        h1 = soup.select_one("h1")
        return ProductDetail(
            name=h1.get_text(strip=True) if h1 else "",
            price=price,
            in_stock="out of stock" not in soup.get_text().lower(),
        )
