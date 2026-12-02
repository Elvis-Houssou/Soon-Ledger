from datetime import UTC, datetime


def now() -> datetime:
    """Horloge unique de l'application (remplaçable dans les tests)."""
    return datetime.now(UTC)
