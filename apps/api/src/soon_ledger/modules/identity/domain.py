"""Règles pures de l'identité (aucune base, aucun réseau)."""

from datetime import datetime, timedelta
from enum import StrEnum

REFRESH_TTL_REMEMBER = timedelta(days=30)
REFRESH_TTL_SESSION = timedelta(hours=12)
PASSWORD_RESET_TTL = timedelta(minutes=15)
PASSWORD_MIN_LENGTH = 10
PASSWORD_MAX_LENGTH = 128


def refresh_ttl(remember_me: bool) -> timedelta:
    return REFRESH_TTL_REMEMBER if remember_me else REFRESH_TTL_SESSION


class RefreshOutcome(StrEnum):
    VALID = "valid"
    EXPIRED = "expired"
    # Jeton déjà remplacé puis présenté à nouveau : signe de vol => toute la famille est révoquée.
    REUSED = "reused"
    REVOKED = "revoked"


def refresh_outcome(
    *, expires_at: datetime, revoked_at: datetime | None, replaced: bool, now: datetime
) -> RefreshOutcome:
    if revoked_at is not None:
        return RefreshOutcome.REUSED if replaced else RefreshOutcome.REVOKED
    if now >= expires_at:
        return RefreshOutcome.EXPIRED
    return RefreshOutcome.VALID


def password_problem(password: str) -> str | None:
    """Renvoie la raison du refus, ou None si le mot de passe est acceptable."""
    if len(password) < PASSWORD_MIN_LENGTH:
        return f"Au moins {PASSWORD_MIN_LENGTH} caractères."
    if len(password) > PASSWORD_MAX_LENGTH:
        return f"Au plus {PASSWORD_MAX_LENGTH} caractères."
    if password.isdigit() or password.isalpha():
        return "Mélangez lettres et chiffres ou symboles."
    return None
