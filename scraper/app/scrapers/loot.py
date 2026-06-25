from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from playwright.async_api import async_playwright
import re


class LootScraper(BaseScraper):
    store_name = "Loot"
    store_slug = "loot"
    base_url = "https://www.loot.co.za"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                # Navigate to search page
                search_url = f"{self.base_url}/search?query={query}"
                await page.goto(search_url, wait_until='domcontentloaded', timeout=30000)
                await page.wait_for_timeout(3000)
                
                # Wait for products to load
                await page.wait_for_selector('[class*="productCard"], [class*="ProductCard"]', timeout=10000)
                
                # Extract product data
                products = await page.evaluate("""
                    () => {
                        const products = [];
                        const productCards = document.querySelectorAll('[class*="productCard"], [class*="ProductCard"]');
                        
                        productCards.forEach(card => {
                            try {
                                // Get product link
                                const linkEl = card.querySelector('a[itemprop="url"]');
                                const url = linkEl ? linkEl.href : '';
                                
                                // Get product name
                                const nameEl = card.querySelector('[itemprop="name"], h3, h2');
                                const name = nameEl ? nameEl.textContent.trim() : '';
                                
                                // Get price
                                const priceEl = card.querySelector('[itemprop="price"], [class*="price"]');
                                let priceText = priceEl ? priceEl.textContent.trim() : '';
                                // Clean price text (remove R, commas, spaces)
                                priceText = priceText.replace(/[R,\\s]/g, '');
                                
                                // Get image
                                const imgEl = card.querySelector('img[itemprop="image"], img');
                                const imageUrl = imgEl ? imgEl.src : '';
                                
                                // Get brand
                                const brandEl = card.querySelector('[itemprop="brand"]');
                                const brand = brandEl ? brandEl.textContent.trim() : '';
                                
                                // Get rating
                                const ratingEl = card.querySelector('[itemprop="ratingValue"]');
                                const rating = ratingEl ? parseFloat(ratingEl.textContent) : null;
                                
                                // Get review count
                                const reviewEl = card.querySelector('[itemprop="reviewCount"]');
                                const reviewCount = reviewEl ? parseInt(reviewEl.textContent) : null;
                                
                                if (name && priceText) {
                                    products.push({
                                        name,
                                        priceText,
                                        url,
                                        imageUrl,
                                        brand,
                                        rating,
                                        reviewCount
                                    });
                                }
                            } catch (e) {
                                console.error('Error parsing product:', e);
                            }
                        });
                        
                        return products;
                    }
                """)
                
                # Parse products
                for product_data in products:
                    try:
                        # Parse price
                        price = float(product_data['priceText'])
                        
                        results.append(ProductResult(
                            name=product_data['name'],
                            slug=slugify(product_data['name']),
                            brand=product_data['brand'] if product_data['brand'] else None,
                            price=price,
                            url=product_data['url'],
                            image_url=product_data['imageUrl'] if product_data['imageUrl'] else None,
                            in_stock=True,
                            rating=product_data['rating'],
                            review_count=product_data['reviewCount'],
                            store_slug=self.store_slug,
                        ))
                    except (ValueError, TypeError) as e:
                        continue
                
                await browser.close()
                
        except Exception as e:
            print(f"[Loot] Search error: {e}")

        await self._rate_limit()
        return results

    async def get_product_details(self, url: str) -> ProductDetail:
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                await page.goto(url, wait_until='domcontentloaded', timeout=30000)
                await page.wait_for_timeout(2000)
                
                # Extract product details
                details = await page.evaluate("""
                    () => {
                        const nameEl = document.querySelector('[itemprop="name"], h1');
                        const name = nameEl ? nameEl.textContent.trim() : '';
                        
                        const priceEl = document.querySelector('[itemprop="price"], [class*="price"]');
                        let priceText = priceEl ? priceEl.textContent.trim() : '';
                        priceText = priceText.replace(/[R,\\s]/g, '');
                        
                        const inStock = !document.body.textContent.toLowerCase().includes('out of stock');
                        
                        return { name, priceText, inStock };
                    }
                """)
                
                await browser.close()
                
                price = float(details['priceText']) if details['priceText'] else 0
                
                return ProductDetail(
                    name=details['name'],
                    price=price,
                    in_stock=details['inStock'],
                )
        except Exception as e:
            print(f"[Loot] Product detail error: {e}")
            return ProductDetail(name="", price=0, in_stock=False)
