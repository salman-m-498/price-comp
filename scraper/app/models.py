from pydantic import BaseModel
from datetime import datetime


class ProductResult(BaseModel):
    name: str
    slug: str
    brand: str | None = None
    category: str | None = None
    model_number: str | None = None
    image_url: str | None = None
    description: str | None = None
    price: float
    original_price: float | None = None
    delivery_fee: float | None = None
    url: str
    in_stock: bool = True
    rating: float | None = None
    review_count: int | None = None
    store_slug: str


class ProductDetail(BaseModel):
    name: str
    price: float
    original_price: float | None = None
    in_stock: bool = True
    rating: float | None = None
    review_count: int | None = None
    delivery_fee: float | None = None
    description: str | None = None
    image_url: str | None = None
    specifications: dict[str, str] = {}


class ScrapeRequest(BaseModel):
    query: str
    location: str | None = None
    stores: list[str] | None = None


class ScrapeResponse(BaseModel):
    query: str
    results: list[ProductResult]
    stores_searched: list[str]
    duration_seconds: float
