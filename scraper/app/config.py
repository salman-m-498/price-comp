from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql://pricecomp:pricecomp_dev@localhost:5432/pricecomp"
    redis_url: str = "redis://localhost:6379"
    proxy_url: str = ""
    scraper_user_agent: str = "PriceComp-Bot/1.0 (+https://pricecomp.co.za)"
    request_timeout: int = 30
    max_retries: int = 3
    rate_limit_delay: float = 2.0

    class Config:
        env_file = ".env"


settings = Settings()
