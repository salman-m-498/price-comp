from app.scrapers.base import BaseScraper
from app.models import ProductResult, ProductDetail
from slugify import slugify
from playwright.async_api import async_playwright
import re


class TakealotScraper(BaseScraper):
    store_name = "Takealot"
    store_slug = "takealot"
    base_url = "https://www.takealot.com"

    async def search(self, query: str, location: str | None = None) -> list[ProductResult]:
        results = []
        
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                # Navigate to homepage first
                await page.goto(self.base_url, timeout=60000)
                await page.wait_for_timeout(3000)
                
                # Find and fill the search box
                search_input = await page.query_selector('input[name="search"]')
                if search_input:
                    await search_input.fill(query)
                    await page.wait_for_timeout(1000)
                    
                    # Press Enter to trigger search
                    await search_input.press('Enter')
                    await page.wait_for_timeout(5000)
                
                # Wait for products to load
                await page.wait_for_selector(".product-card", timeout=15000)
                await page.wait_for_timeout(3000)
                
                # Extract product data from the page
                products_data = await page.evaluate("""
                    () => {
                        const products = [];
                        const productCards = document.querySelectorAll('.product-card');
                        
                        productCards.forEach(card => {
                            try {
                                const titleEl = card.querySelector('.product-card-module_product-title_16xh8');
                                const priceEl = card.querySelector('.product-card-price-module_price_westP .currency');
                                const linkEl = card.querySelector('a.product-card-module_link-underlay_3sfaA');
                                const imgEl = card.querySelector('img.product-card-image-module_product-image_3mJsJ');
                                const ratingEl = card.querySelector('.rating-module_rating_1rLjy .score');
                                const reviewEl = card.querySelector('.rating-module_review-count_3g6zO');
                                const brandEl = card.querySelector('.product-card-module_product-brand_3VqJy');
                                
                                const title = titleEl ? titleEl.textContent.trim() : '';
                                const priceText = priceEl ? priceEl.textContent.trim() : '';
                                const url = linkEl ? linkEl.href : '';
                                const image = imgEl ? imgEl.src : '';
                                const ratingText = ratingEl ? ratingEl.textContent.trim() : '';
                                const reviewText = reviewEl ? reviewEl.textContent.trim() : '';
                                const brand = brandEl ? brandEl.textContent.trim() : '';
                                
                                if (title && priceText) {
                                    products.push({
                                        title,
                                        priceText,
                                        url,
                                        image,
                                        ratingText,
                                        reviewText,
                                        brand
                                    });
                                }
                            } catch (e) {
                                console.error('Error parsing product:', e);
                            }
                        });
                        
                        return products;
                    }
                """)
                
                # Parse the extracted data
                for product_data in products_data:
                    try:
                        # Parse price (format: "R 1,299" or "R1299")
                        price_text = product_data['priceText'].replace('R', '').replace(',', '').replace(' ', '').strip()
                        price = float(price_text)
                        
                        # Parse rating
                        rating = None
                        if product_data['ratingText']:
                            try:
                                rating = float(product_data['ratingText'])
                            except:
                                pass
                        
                        # Parse review count
                        review_count = None
                        if product_data['reviewText']:
                            try:
                                review_text = product_data['reviewText'].replace('(', '').replace(')', '').strip()
                                review_count = int(review_text)
                            except:
                                pass
                        
                        results.append(ProductResult(
                            name=product_data['title'],
                            slug=slugify(product_data['title']),
                            brand=product_data['brand'] if product_data['brand'] else None,
                            price=price,
                            url=product_data['url'],
                            image_url=product_data['image'],
                            in_stock=True,
                            rating=rating,
                            review_count=review_count,
                            store_slug=self.store_slug,
                        ))
                    except (ValueError, TypeError) as e:
                        continue
                
                await browser.close()
                
        except Exception as e:
            print(f"[Takealot] Search error: {e}")

        await self._rate_limit()
        return results

    async def get_product_details(self, url: str) -> ProductDetail:
        try:
            async with async_playwright() as p:
                browser = await p.chromium.launch(headless=True)
                page = await browser.new_page()
                
                await page.goto(url, timeout=30000)
                await page.wait_for_load_state("networkidle")
                
                # Extract product details
                details = await page.evaluate("""
                    () => {
                        const titleEl = document.querySelector('h1');
                        const priceEl = document.querySelector('.product-price .price, .buybox-price');
                        
                        return {
                            name: titleEl ? titleEl.textContent.trim() : '',
                            price: priceEl ? priceEl.textContent.trim() : ''
                        };
                    }
                """)
                
                await browser.close()
                
                price = 0
                if details['price']:
                    price_text = re.sub(r"[^\d.]", "", details['price'])
                    price = float(price_text) if price_text else 0
                
                return ProductDetail(
                    name=details['name'],
                    price=price,
                    in_stock=True,
                )
        except Exception as e:
            print(f"[Takealot] Product detail error: {e}")
            return ProductDetail(name="", price=0, in_stock=False)
