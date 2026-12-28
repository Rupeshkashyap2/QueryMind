"""Counts recent requests in memory. Enough for one server process."""

import time
from collections import defaultdict, deque
from threading import Lock


class RateLimiter:
    def __init__(self, limit: int, seconds: int):
        self.limit = limit
        self.seconds = seconds
        self._hits: dict[str, deque] = defaultdict(deque)
        self._lock = Lock()

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        with self._lock:
            hits = self._hits[key]
            while hits and now - hits[0] > self.seconds:
                hits.popleft()
            if len(hits) >= self.limit:
                return False
            hits.append(now)
            return True

    def clear(self, key: str | None = None) -> None:
        with self._lock:
            if key is None:
                self._hits.clear()
            else:
                self._hits.pop(key, None)


login_limiter = RateLimiter(limit=5, seconds=300)
# For all visitors together: an attacker can fake or change an address.
login_total_limiter = RateLimiter(limit=30, seconds=300)
ai_minute_limiter = RateLimiter(limit=10, seconds=60)
ai_day_limiter = RateLimiter(limit=200, seconds=86400)
