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
                    name_el = item.select_one("h2 a span, h2 span")
                    name = name_el.get_text(strip=True) if name_el else ""
                    if not name:
                        continue

                    price_whole = item.select_one(".a-price-whole")
                    price_frac = item.select_one(".a-price-fraction")
                    if not price_whole:
                        continue
                    price_str = price_whole.get_text(strip=True).replace(",", "")
                    if price_frac:
                        price_str += "." + price_frac.get_text(strip=True)
                    price = float(price_str) if price_str else 0
                    if not price:
                        continue

                    link_el = item.select_one("h2 a[href]")
                    product_url = link_el["href"] if link_el else ""
                    if product_url and not product_url.startswith("http"):
                        product_url = self.base_url + product_url

                    img_el = item.select_one("img.s-image")
                    image_url = img_el["src"] if img_el else None

                    rating_el = item.select_one(".a-icon-star-small .a-icon-alt")
                    rating = None
                    if rating_el:
                        rating_text = rating_el.get_text(strip=True)
                        rating_match = re.search(r"(\d+\.?\d*)", rating_text)
                        if rating_match:
                            rating = float(rating_match.group(1))

                    review_el = item.select_one("[data-csa-c-func-deps='aui-da-a-popover'] + span .a-size-base")
                    review_count = None
                    if review_el:
                        review_text = re.sub(r"[^\d]", "", review_el.get_text())
                        review_count = int(review_text) if review_text else None

                    results.append(ProductResult(
                        name=name,
                        slug=slugify(name),
                        price=price,
                        url=product_url,
                        image_url=image_url,
                        in_stock=True,
                        rating=rating,
                        review_count=review_count,
                        store_slug=self.store_slug,
                    ))
                except (ValueError, TypeError):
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
