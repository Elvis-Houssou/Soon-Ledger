"""Primitives de sécurité : mots de passe, jetons opaques, JWT d'accès (ADR 004)."""

import base64
import hashlib
import secrets
from dataclasses import dataclass
from datetime import datetime, timedelta
from uuid import UUID

import jwt
from cryptography.fernet import Fernet
from pwdlib import PasswordHash
from pwdlib.hashers.argon2 import Argon2Hasher

from soon_ledger.core.config import get_settings

ACCESS_TTL = timedelta(minutes=10)
JWT_ALGORITHM = "HS256"
_hasher = PasswordHash((Argon2Hasher(),))
# Vérifié quand l'e-mail n'existe pas : même durée de réponse, pas d'énumération des comptes.
_DUMMY_HASH = _hasher.hash("timing-equalizer-not-a-real-password")


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password: str, password_hash: str | None) -> bool:
    if password_hash is None:
        _hasher.verify(password, _DUMMY_HASH)
        return False
    return _hasher.verify(password, password_hash)


def new_opaque_token() -> str:
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


@dataclass(frozen=True)
class AccessClaims:
    user_id: UUID
    organization_id: UUID | None
    membership_id: UUID | None
    roles: tuple[str, ...]
    authz_version: int | None


class InvalidAccessToken(Exception):
    pass


def encode_access_token(claims: AccessClaims, issued_at: datetime) -> str:
    payload = {
        "sub": str(claims.user_id),
        "org": str(claims.organization_id) if claims.organization_id else None,
        "mid": str(claims.membership_id) if claims.membership_id else None,
        "roles": list(claims.roles),
        "av": claims.authz_version,
        "iat": issued_at,
        "exp": issued_at + ACCESS_TTL,
    }
    key = get_settings().jwt_signing_key.get_secret_value()
    return jwt.encode(payload, key, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> AccessClaims:
    key = get_settings().jwt_signing_key.get_secret_value()
    try:
        p = jwt.decode(token, key, algorithms=[JWT_ALGORITHM], options={"require": ["exp", "sub"]})
        if "purpose" in p:  # un ticket 2FA n'est jamais un jeton d'accès
            raise InvalidAccessToken
        return AccessClaims(
            user_id=UUID(p["sub"]),
            organization_id=UUID(p["org"]) if p.get("org") else None,
            membership_id=UUID(p["mid"]) if p.get("mid") else None,
            roles=tuple(p.get("roles", [])),
            authz_version=p.get("av"),
        )
    except (jwt.PyJWTError, ValueError, KeyError) as exc:
        raise InvalidAccessToken from exc


# --- Secrets 2FA chiffrés au repos ----------------------------------------------------------


def _fernet() -> Fernet:
    raw = get_settings().totp_encryption_key.get_secret_value().encode()
    return Fernet(base64.urlsafe_b64encode(hashlib.sha256(raw).digest()))


def encrypt_secret(value: str) -> str:
    return _fernet().encrypt(value.encode()).decode()


def decrypt_secret(token: str) -> str:
    return _fernet().decrypt(token.encode()).decode()


# --- Ticket 2FA : mot de passe vérifié, code TOTP encore attendu (5 min) --------------------

MFA_PURPOSE = "mfa"


def encode_mfa_ticket(
    user_id: UUID,
    remember_me: bool,
    preferred_org: UUID | None,
    issued_at: datetime,
    ttl: timedelta,
) -> str:
    payload = {
        "sub": str(user_id),
        "purpose": MFA_PURPOSE,
        "rm": remember_me,
        "org": str(preferred_org) if preferred_org else None,
        "iat": issued_at,
        "exp": issued_at + ttl,
    }
    return jwt.encode(payload, get_settings().jwt_signing_key.get_secret_value(), JWT_ALGORITHM)


def decode_mfa_ticket(token: str) -> tuple[UUID, bool, UUID | None]:
    key = get_settings().jwt_signing_key.get_secret_value()
    try:
        p = jwt.decode(token, key, algorithms=[JWT_ALGORITHM], options={"require": ["exp", "sub"]})
        if p.get("purpose") != MFA_PURPOSE:
            raise InvalidAccessToken
        return UUID(p["sub"]), bool(p.get("rm")), UUID(p["org"]) if p.get("org") else None
    except (jwt.PyJWTError, ValueError, KeyError) as exc:
        raise InvalidAccessToken from exc
