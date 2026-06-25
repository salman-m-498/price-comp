# PriceComp - South African Price Comparison

Compare prices across major South African online stores including Takealot, Makro, Amazon.co.za, Woolworths, Checkers, and more.

## Features

- **Multi-store search**: Search once, compare prices across 10+ stores
- **Real-time scraping**: Background scraping keeps prices fresh
- **Price history**: Track price changes over time with interactive charts
- **Location-aware**: Select your location for accurate delivery estimates
- **Smart caching**: Hybrid approach shows cached results instantly while refreshing in background
- **Best deals**: Dedicated deals page showing biggest discounts

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS 4, Recharts
- **Backend API**: Next.js API routes
- **Scraper Service**: Python FastAPI, BeautifulSoup4, httpx
- **Database**: SQLite (development) / PostgreSQL (production) with Prisma ORM
- **Cache/Queue**: Redis (optional)
- **Task Queue**: Celery (for scheduled scraping)

## Project Structure

```
price-comp/
├── web/                    # Next.js application
│   ├── src/app/           # Pages and API routes
│   ├── src/components/    # React components
│   ├── src/lib/           # Utilities, DB, Redis, scraper client
│   └── prisma/            # Database schema and seeds
├── scraper/               # Python scraper service
│   └── app/
│       ├── scrapers/      # Store-specific scrapers (10 stores)
│       ├── main.py        # FastAPI endpoints
│       ├── matcher.py     # Product matching logic
│       └── tasks.py       # Celery scheduled tasks
└── docker-compose.yml     # PostgreSQL + Redis + services (optional)
```

## Quick Start

### Prerequisites

- Node.js 22+ and npm
- Python 3.12+

### 1. Setup Database

```bash
cd web
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

This creates a local SQLite database - no external database required!

### 2. Start Next.js App

```bash
cd web
npm run dev
```

App runs at: http://localhost:3000

### 3. Start Scraper Service

```bash
cd scraper
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Scraper API runs at: http://localhost:8000

### 4. (Optional) Start Celery Workers

For scheduled background scraping:

```bash
cd scraper
source .venv/bin/activate
celery -A app.tasks worker --loglevel=info
celery -A app.tasks beat --loglevel=info
```

### 5. (Optional) Enable Redis Caching

For better performance with Redis caching:

1. Install and start Redis
2. Update `web/.env`:
   ```
   REDIS_URL=redis://localhost:6379
   ```
3. Restart the Next.js app

The app works fine without Redis - caching is optional.

## Stores Implemented

1. **Takealot** - Electronics, appliances, home goods
2. **Makro** - Bulk buys, electronics, groceries
3. **Amazon.co.za** - International/local mix
4. **Woolworths** - Premium groceries, home, fashion
5. **Incredible Connection** - Electronics and appliances
6. **Loot** - General retailer
7. **Checkers** - Groceries and essentials
8. **Game** - General merchandise, appliances
9. **Bob Shop** - Marketplace (new/used)
10. **Evetech** - Tech/electronics

## How It Works

### Search Flow (Hybrid Approach)

1. User searches for "microwave"
2. Check Redis cache for recent results (< 4 hours)
3. If cache hit and fresh: return immediately
4. If cache hit but stale: return cached results + trigger background refresh
5. If cache miss: query PostgreSQL
6. If DB has products: return results + trigger background refresh if listings are old
7. If DB empty: trigger immediate scrape, return results when ready
8. Scraper service scrapes all stores, syncs results to DB via `/api/sync`

### Product Matching

Products from different stores are matched using:
- Model number extraction (regex patterns)
- Name normalization (lowercase, remove stop words)
- Fuzzy text matching (thefuzz library, 85% threshold)
- Brand filtering

### Price History

Every scrape creates a `PriceHistory` entry, enabling:
- Price trend charts per product
- "Best price ever" indicators
- Price drop alerts (future feature)

## API Endpoints

### Next.js API

- `GET /api/search?q=microwave&location=jhb` - Search products
- `GET /api/products?id=xxx` - Get product details
- `GET /api/stores` - List all stores
- `POST /api/scrape` - Trigger manual scrape
- `POST /api/sync` - Sync scraper results to DB (called by scraper service)

### Scraper API

- `GET /health` - Health check
- `GET /stores` - List available scrapers
- `POST /scrape` - Scrape all stores for query
- `POST /scrape/{store_slug}` - Scrape specific store

## Configuration

### Environment Variables

Create `.env` in root:

```env
DATABASE_URL=postgresql://pricecomp:pricecomp_dev@localhost:5432/pricecomp
REDIS_URL=redis://localhost:6379
SCRAPER_API_URL=http://localhost:8000
PROXY_URL=  # Optional: proxy for scraping
```

### Adding a New Store

1. Create `scraper/app/scrapers/newstore.py`
2. Extend `BaseScraper` class
3. Implement `search()` and `get_product_details()` methods
4. Register in `scraper/app/scrapers/__init__.py`
5. Add store to `web/prisma/seed.ts`
6. Re-run `npm run db:seed`

## Development

### Run All Services

```bash
# Terminal 1: Infrastructure
docker compose up postgres redis

# Terminal 2: Next.js
cd web && npm run dev

# Terminal 3: Scraper
cd scraper && source .venv/bin/activate && uvicorn app.main:app --reload

# Terminal 4: Celery (optional)
cd scraper && source .venv/bin/activate && celery -A app.tasks worker --beat
```

### Database Management

```bash
cd web

# View database
npx prisma studio

# Reset database
npx prisma migrate reset

# Create migration
npx prisma migrate dev --name your_migration
```

## Production Deployment

### Docker Compose (Full Stack)

```bash
docker compose up --build
```

This starts:
- PostgreSQL
- Redis
- Next.js app (port 3000)
- Scraper API (port 8000)
- Celery worker
- Celery beat

### Environment Variables for Production

Update `.env` with production values:
- Strong database password
- Redis password (if using Redis Cloud)
- Proxy URL (residential proxy service recommended)
- Proper CORS origins

## Troubleshooting

### Scraper returns empty results

- Check if store website structure changed
- Verify selectors in scraper file
- Check for bot protection (may need proxy/headers)
- Test scraper directly: `curl -X POST http://localhost:8000/scrape/takealot?query=microwave`

### Database connection errors

- Ensure PostgreSQL is running: `docker compose ps`
- Check DATABASE_URL in `.env`
- Verify database exists: `docker compose exec postgres psql -U pricecomp -l`

### Redis connection errors

- Ensure Redis is running: `docker compose ps`
- Check REDIS_URL in `.env`
- Test connection: `docker compose exec redis redis-cli ping`

## Legal Considerations

- Scraping may violate terms of service for some stores
- Use respectful rate limiting (configured in `scraper/app/rate_limiter.py`)
- Consider reaching out to stores for official API access
- Add proper User-Agent headers identifying your bot
- Check `robots.txt` before scraping

## Future Enhancements

- [ ] User accounts with price alerts
- [ ] Email notifications for price drops
- [ ] Browser extension for on-the-fly comparisons
- [ ] Mobile app (React Native)
- [ ] Affiliate link integration for revenue
- [ ] More stores (Superbalist, Bash, etc.)
- [ ] Product reviews aggregation
- [ ] Stock availability tracking
- [ ] Delivery time estimates
- [ ] Coupon/voucher code detection

## License

MIT

## Contributing

Contributions welcome! Please:
1. Fork the repo
2. Create a feature branch
3. Test your changes
4. Submit a pull request
