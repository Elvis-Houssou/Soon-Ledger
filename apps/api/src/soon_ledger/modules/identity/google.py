"""Connexion Google (OAuth 2.0 / OpenID Connect, flux « authorization code »)."""

from dataclasses import dataclass
from datetime import timedelta
from typing import Any
from urllib.parse import urlencode

import httpx
import jwt
from starlette.concurrency import run_in_threadpool

from soon_ledger.core import clock
from soon_ledger.core.config import get_settings
from soon_ledger.core.errors import DomainError

AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
TOKEN_URL = "https://oauth2.googleapis.com/token"  # noqa: S105 (URL publique, pas un secret)
JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs"
ISSUERS = ("https://accounts.google.com", "accounts.google.com")
STATE_TTL = timedelta(minutes=10)
_jwks = jwt.PyJWKClient(JWKS_URL, cache_keys=True)


@dataclass(frozen=True)
class GoogleProfile:
    subject: str
    email: str
    full_name: str


def _client() -> tuple[str, str]:
    s = get_settings()
    if not s.google_client_id or not s.google_client_secret:
        raise DomainError("GOOGLE_NOT_CONFIGURED", "La connexion Google n'est pas encore activée.")
    return s.google_client_id, s.google_client_secret.get_secret_value()


def redirect_uri() -> str:
    return f"{get_settings().web_origin}/api/v1/auth/google/callback"


def encode_state(data: dict[str, Any], nonce: str) -> str:
    """État signé : intention + données du formulaire, lié au navigateur par le cookie `nonce`."""
    key = get_settings().jwt_signing_key.get_secret_value()
    now = clock.now()
    payload = {**data, "nonce": nonce, "aud": "google-state", "exp": now + STATE_TTL}
    return jwt.encode(payload, key, algorithm="HS256")


def decode_state(state: str) -> dict[str, Any]:
    key = get_settings().jwt_signing_key.get_secret_value()
    try:
        data: dict[str, Any] = jwt.decode(state, key, algorithms=["HS256"], audience="google-state")
    except jwt.PyJWTError as exc:
        raise DomainError("GOOGLE_STATE_INVALID", "Session Google expirée.") from exc
    return data


def authorization_url(state: str, nonce: str) -> str:
    client_id, _ = _client()
    query = {
        "client_id": client_id,
        "redirect_uri": redirect_uri(),
        "response_type": "code",
        "scope": "openid email profile",
        "state": state,
        "nonce": nonce,
        "prompt": "select_account",
    }
    return f"{AUTH_URL}?{urlencode(query)}"


async def exchange_code(code: str, nonce: str) -> GoogleProfile:
    client_id, client_secret = _client()
    async with httpx.AsyncClient(timeout=10) as http:
        response = await http.post(
            TOKEN_URL,
            data={
                "code": code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": redirect_uri(),
                "grant_type": "authorization_code",
            },
        )
    if response.status_code != 200:
        raise DomainError("GOOGLE_EXCHANGE_FAILED", "Google a refusé la connexion.")
    id_token: str = response.json()["id_token"]
    signing_key = await run_in_threadpool(_jwks.get_signing_key_from_jwt, id_token)
    try:
        claims = jwt.decode(
            id_token,
            signing_key.key,
            algorithms=["RS256"],
            audience=client_id,
            issuer=ISSUERS,
        )
    except jwt.PyJWTError as exc:
        raise DomainError("GOOGLE_TOKEN_INVALID", "Jeton Google invalide.") from exc
    return profile_from_claims(claims, nonce)


def profile_from_claims(claims: dict[str, Any], nonce: str) -> GoogleProfile:
    if claims.get("nonce") != nonce:
        raise DomainError("GOOGLE_TOKEN_INVALID", "Jeton Google invalide.")
    if not claims.get("email_verified"):
        raise DomainError("GOOGLE_EMAIL_UNVERIFIED", "Votre adresse Google n'est pas vérifiée.")
    email = str(claims["email"]).lower()
    return GoogleProfile(str(claims["sub"]), email, str(claims.get("name") or email))
