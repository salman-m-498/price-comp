from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from bs4 import BeautifulSoup
import re


class IncredibleScraper(BaseScraper):
    store_name = "Incredible Connection"
    store_slug = "incredible-connection"
    base_url = "https://www.incredible.co.za"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        try:
            url = f"{self.base_url}/search?q={query}"
            resp = await self.client.get(url)
            if resp.status_code != 200:
                return results

            soup = BeautifulSoup(resp.text, "lxml")
            product_cards = soup.select(".product-card, .product-item, .search-result-item")

            for card in product_cards[:20]:
                try:
                    name_el = card.select_one(".product-title, .product-name, h3, h4")
                    name = name_el.get_text(strip=True) if name_el else ""
                    if not name:
                        continue

                    price_el = card.select_one(".product-price, .price, .current-price")
                    price_text = re.sub(r"[^\d.]", "", price_el.get_text()) if price_el else ""
                    price = float(price_text) if price_text else 0
                    if not price:
                        continue

                    link_el = card.select_one("a[href]")
                    product_url = link_el["href"] if link_el else ""
                    if product_url and not product_url.startswith("http"):
                        product_url = self.base_url + product_url

                    img_el = card.select_one("img[src]")
                    image_url = img_el["src"] if img_el else None

                    results.append(ProductResult(
                        name=name,
                        slug=slugify(name),
                        price=price,
                        url=product_url,
                        image_url=image_url,
                        in_stock=True,
                        store_slug=self.store_slug,
                    ))
                except (ValueError, TypeError):
                    continue

            await self._rate_limit()
        except Exception as e:
            print(f"[Incredible Connection] Search error: {e}")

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
