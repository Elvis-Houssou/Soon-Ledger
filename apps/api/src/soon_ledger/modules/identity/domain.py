"""Règles pures de l'identité (aucune base, aucun réseau)."""

import base64
import hashlib
import hmac
import secrets
import struct
from datetime import datetime, timedelta
from enum import StrEnum
from urllib.parse import quote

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


# --- 2FA TOTP (RFC 6238 : HMAC-SHA1, 6 chiffres, pas de 30 s) -----------------------------

TOTP_STEP_SECONDS = 30
TOTP_DIGITS = 6
TOTP_DRIFT_STEPS = 1  # tolère une horloge de téléphone décalée de ±30 s
RECOVERY_CODE_COUNT = 10
MFA_TICKET_TTL = timedelta(minutes=5)


def totp_at(secret_b32: str, step: int) -> str:
    key = base64.b32decode(secret_b32.upper() + "=" * (-len(secret_b32) % 8))
    digest = hmac.new(key, struct.pack(">Q", step), hashlib.sha1).digest()
    offset = digest[-1] & 0x0F
    value = int.from_bytes(digest[offset : offset + 4], "big") & 0x7FFFFFFF
    return str(value % 10**TOTP_DIGITS).zfill(TOTP_DIGITS)


def totp_step(now: datetime) -> int:
    return int(now.timestamp()) // TOTP_STEP_SECONDS


def totp_match(secret_b32: str, code: str, now: datetime, last_step: int | None) -> int | None:
    """Pas accepté pour ce code, ou None. Un pas déjà utilisé est refusé (pas de rejeu)."""
    code = code.replace(" ", "")
    if len(code) != TOTP_DIGITS or not code.isdigit():
        return None
    current = totp_step(now)
    for step in range(current - TOTP_DRIFT_STEPS, current + TOTP_DRIFT_STEPS + 1):
        if (last_step is None or step > last_step) and hmac.compare_digest(
            totp_at(secret_b32, step), code
        ):
            return step
    return None


def new_totp_secret() -> str:
    return base64.b32encode(secrets.token_bytes(20)).decode().rstrip("=")


def otpauth_uri(secret_b32: str, email: str) -> str:
    label = quote(f"SOON LEDGER:{email}")
    return f"otpauth://totp/{label}?secret={secret_b32}&issuer=SOON%20LEDGER&digits=6&period=30"


def new_recovery_codes() -> list[str]:
    """10 codes « xxxxx-xxxxx » lisibles (sans 0/O ni 1/l)."""
    alphabet = "23456789abcdefghjkmnpqrstuvwxyz"
    return [
        "-".join("".join(secrets.choice(alphabet) for _ in range(5)) for _ in range(2))
        for _ in range(RECOVERY_CODE_COUNT)
    ]


def normalize_recovery_code(code: str) -> str:
    raw = code.strip().lower().replace(" ", "").replace("-", "")
    return f"{raw[:5]}-{raw[5:]}"
