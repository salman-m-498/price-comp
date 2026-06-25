from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from bs4 import BeautifulSoup
import re


class AmazonScraper(BaseScraper):
    store_name = "Amazon.co.za"
    store_slug = "amazon"
    base_url = "https://www.amazon.co.za"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        try:
            url = f"{self.base_url}/s?k={query}"
            resp = await self.client.get(url)
            if resp.status_code != 200:
                return results

            soup = BeautifulSoup(resp.text, "lxml")
            items = soup.select("[data-component-type='s-search-result']")

            for item in items[:20]:
                try:
                    # Title
                    name_el = item.select_one("h2 a span, h2 span")
                    name = name_el.get_text(strip=True) if name_el else ""
                    if not name:
                        continue

                    # Price - use .a-offscreen which has clean price text
                    price_el = item.select_one(".a-price .a-offscreen")
                    if not price_el:
                        continue
                    price_text = price_el.get_text(strip=True).replace("R", "").replace("\xa0", "").replace(",", "").strip()
                    price = float(price_text) if price_text else 0
                    if not price:
                        continue

                    # Original price
                    original_price = None
                    list_price_el = item.select_one(".a-text-price .a-offscreen")
                    if list_price_el:
                        list_price_text = list_price_el.get_text(strip=True).replace("R", "").replace("\xa0", "").replace(",", "").strip()
                        try:
                            original_price = float(list_price_text) if list_price_text else None
                        except:
                            pass

                    # Link
                    link_el = item.select_one("h2 a[href]")
                    product_url = link_el["href"] if link_el else ""
                    if product_url and not product_url.startswith("http"):
                        product_url = self.base_url + product_url

                    # Image
                    img_el = item.select_one("img.s-image")
                    image_url = img_el["src"] if img_el else None

                    # Rating
                    rating_el = item.select_one(".a-icon-star-mini .a-icon-alt, .a-icon-star-small .a-icon-alt")
                    rating = None
                    if rating_el:
                        rating_text = rating_el.get_text(strip=True)
                        rating_match = re.search(r"(\d+\.?\d*)", rating_text)
                        if rating_match:
                            rating = float(rating_match.group(1))

                    # Review count
                    review_el = item.select_one(".a-size-mini, .a-size-base.s-underline-text")
                    review_count = None
                    if review_el:
                        review_text = re.sub(r"[^\d]", "", review_el.get_text())
                        review_count = int(review_text) if review_text else None

                    results.append(ProductResult(
                        name=name,
                        slug=slugify(name),
                        price=price,
                        original_price=original_price,
                        url=product_url,
                        image_url=image_url,
                        in_stock=True,
                        rating=rating,
                        review_count=review_count,
                        store_slug=self.store_slug,
                    ))
                except (ValueError, TypeError) as e:
                    continue

            await self._rate_limit()
        except Exception as e:
            print(f"[Amazon] Search error: {e}")

        return results

    async def get_product_details(self, url: str) -> ProductDetail:
        resp = await self.client.get(url)
        soup = BeautifulSoup(resp.text, "lxml")

        price_el = soup.select_one(".a-price .a-offscreen")
        price_text = re.sub(r"[^\d.]", "", price_el.get_text()) if price_el else ""
        price = float(price_text) if price_text else 0

        title = soup.select_one("#productTitle")
        return ProductDetail(
            name=title.get_text(strip=True) if title else "",
            price=price,
            in_stock="out of stock" not in soup.get_text().lower(),
        )
