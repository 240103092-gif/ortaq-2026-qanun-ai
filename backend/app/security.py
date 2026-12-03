import time
from collections import defaultdict


class RateLimiter:
    """Fixed one-minute window, counted per caller address. Questions are not stored."""

    def __init__(self, limit: int) -> None:
        self.limit = limit
        self._hits: dict[str, list[float]] = defaultdict(list)

    def allow(self, key: str) -> bool:
        now = time.monotonic()
        recent = [stamp for stamp in self._hits[key] if now - stamp < 60]
        if len(recent) >= self.limit:
            self._hits[key] = recent
            return False
        recent.append(now)
        self._hits[key] = recent
        return True
