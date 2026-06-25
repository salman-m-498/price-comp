import time
import asyncio
from collections import defaultdict


class RateLimiter:
    def __init__(self, delay: float = 2.0):
        self._delay = delay
        self._last_request: dict[str, float] = defaultdict(float)
        self._locks: dict[str, asyncio.Lock] = {}

    def _get_lock(self, store: str) -> asyncio.Lock:
        if store not in self._locks:
            self._locks[store] = asyncio.Lock()
        return self._locks[store]

    async def wait(self, store: str):
        lock = self._get_lock(store)
        async with lock:
            now = time.time()
            elapsed = now - self._last_request[store]
            if elapsed < self._delay:
                await asyncio.sleep(self._delay - elapsed)
            self._last_request[store] = time.time()


rate_limiter = RateLimiter()
