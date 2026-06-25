from app.scrapers.takealot import TakealotScraper
from app.scrapers.makro import MakroScraper
from app.scrapers.incredible import IncredibleScraper
from app.scrapers.loot import LootScraper
from app.scrapers.amazon import AmazonScraper
from app.scrapers.woolworths import WoolworthsScraper
from app.scrapers.checkers import CheckersScraper
from app.scrapers.game import GameScraper
from app.scrapers.bobshop import BobshopScraper
from app.scrapers.evetech import EvetechScraper
from app.scrapers.base import BaseScraper

SCRAPER_REGISTRY: dict[str, type[BaseScraper]] = {
    "takealot": TakealotScraper,
    "makro": MakroScraper,
    "incredible-connection": IncredibleScraper,
    "loot": LootScraper,
    "amazon": AmazonScraper,
    "woolworths": WoolworthsScraper,
    "checkers": CheckersScraper,
    "game": GameScraper,
    "bobshop": BobshopScraper,
    "evetech": EvetechScraper,
}


def get_scraper(store_slug: str) -> BaseScraper | None:
    scraper_cls = SCRAPER_REGISTRY.get(store_slug)
    if scraper_cls:
        return scraper_cls()
    return None


def get_all_scrapers() -> list[BaseScraper]:
    return [cls() for cls in SCRAPER_REGISTRY.values()]
