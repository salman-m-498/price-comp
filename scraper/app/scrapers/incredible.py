from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from playwright.async_api import async_playwright
import re


class IncredibleScraper(BaseScraper):
    store_name = "Incredible Connection"
    store_slug = "incredible-connection"
    base_url = "https://www.incredible.co.za"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                # Navigate to search page
                search_url = f"{self.base_url}/catalogsearch/result/?q={query}"
                await page.goto(search_url, wait_until='networkidle', timeout=60000)
                await page.wait_for_timeout(5000)
                
                # Extract product data
                products = await page.evaluate("""
                    () => {
                        const results = [];
                        const productItems = document.querySelectorAll('li.item.product.product-item');
                        
                        for (const item of productItems) {
                            try {
                                // Get product name
                                const nameEl = item.querySelector('.product-item-link, h3, h2, a.product-item-link');
                                const name = nameEl ? nameEl.textContent.trim() : '';
                                
                                // Get price
                                const priceEl = item.querySelector('.price, [data-price-type="finalPrice"], .special-price .price');
                                let priceText = '';
                                if (priceEl) {
                                    priceText = priceEl.textContent.trim();
                                    // Extract numeric price
                                    const priceMatch = priceText.match(/R\\s*([\\d,]+(?:\\.\\d{2})?)/);
                                    if (priceMatch) {
                                        priceText = priceMatch[1].replace(',', '');
                                    }
                                }
                                
                                // Get URL
                                const linkEl = item.querySelector('a.product-item-link, a[href*="/"]');
                                const url = linkEl ? linkEl.href : '';
                                
                                // Get image
                                const imgEl = item.querySelector('img.product-image, img[src*="product"]');
                                const imageUrl = imgEl ? imgEl.src : '';
                                
                                // Get brand (if available)
                                const brandEl = item.querySelector('.product-brand, [class*="brand"]');
                                const brand = brandEl ? brandEl.textContent.trim() : '';
                                
                                // Get rating (if available)
                                const ratingEl = item.querySelector('.rating-result span[style*="width"]');
                                let rating = null;
                                if (ratingEl) {
                                    const style = ratingEl.getAttribute('style') || '';
                                    const widthMatch = style.match(/width:\\s*(\\d+)%/);
                                    if (widthMatch) {
                                        rating = parseFloat(widthMatch[1]) / 20; // Convert percentage to 5-star scale
                                    }
                                }
                                
                                if (name && priceText) {
                                    results.push({
                                        name,
                                        priceText,
                                        url,
                                        imageUrl,
                                        brand,
                                        rating
                                    });
                                }
                            } catch (e) {
                                console.error('Error parsing product:', e);
                            }
                        }
                        
                        return results;
                    }
                """)
                
                # Parse products
                for product_data in products:
                    try:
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
                            store_slug=self.store_slug,
                        ))
                    except (ValueError, TypeError) as e:
                        continue
                
                await browser.close()
                
        except Exception as e:
            print(f"[Incredible Connection] Search error: {e}")

        await self._rate_limit()
        return results

    async def get_product_details(self, url: str) -> ProductDetail:
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                await page.goto(url, wait_until='networkidle', timeout=60000)
                await page.wait_for_timeout(3000)
                
                # Extract product details
                details = await page.evaluate("""
                    () => {
                        const nameEl = document.querySelector('h1.page-title span, h1 span');
                        const name = nameEl ? nameEl.textContent.trim() : '';
                        
                        const priceEl = document.querySelector('.price, [data-price-type="finalPrice"], .special-price .price');
                        let priceText = '';
                        if (priceEl) {
                            priceText = priceEl.textContent.trim();
                            const priceMatch = priceText.match(/R\\s*([\\d,]+(?:\\.\\d{2})?)/);
                            if (priceMatch) {
                                priceText = priceMatch[1].replace(',', '');
                            }
                        }
                        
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
            print(f"[Incredible Connection] Product detail error: {e}")
            return ProductDetail(name="", price=0, in_stock=False)
