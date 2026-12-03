import time
from collections import defaultdict, deque

from soon_ledger.core.errors import TooManyRequests


class RateLimiter:
    """Fenêtre glissante en mémoire.

    shortcut: limite par processus ; passer à un compteur en base ou Redis
    quand l'API tournera sur plusieurs instances.
    """

    def __init__(self, max_hits: int, window_seconds: float) -> None:
        self.max_hits = max_hits
        self.window = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def hit(self, key: str) -> None:
        now = time.monotonic()
        hits = self._hits[key]
        while hits and now - hits[0] > self.window:
            hits.popleft()
        if len(hits) >= self.max_hits:
            raise TooManyRequests(
                "TOO_MANY_ATTEMPTS", "Trop de tentatives. Réessayez dans quelques minutes."
            )
        hits.append(now)

    def reset(self) -> None:
        self._hits.clear()
