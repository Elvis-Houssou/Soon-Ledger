"""Règles pures des organisations (aucune base, aucun réseau)."""

import re
import unicodedata
from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import StrEnum
from uuid import UUID

INVITATION_TTL = timedelta(days=7)
SLUG_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
VALID_ROLES = frozenset({"admin", "decider", "manager", "member"})


class InvitationStatus(StrEnum):
    PENDING = "pending"
    ACCEPTED = "accepted"
    REVOKED = "revoked"
    EXPIRED = "expired"


def invitation_status(
    *,
    expires_at: datetime,
    accepted_at: datetime | None,
    revoked_at: datetime | None,
    now: datetime,
) -> InvitationStatus:
    if accepted_at is not None:
        return InvitationStatus.ACCEPTED
    if revoked_at is not None:
        return InvitationStatus.REVOKED
    if now >= expires_at:
        return InvitationStatus.EXPIRED
    return InvitationStatus.PENDING


# Segments d'URL du site web (langues, pages publiques) : une organisation ne peut pas les prendre.
RESERVED_SLUGS = frozenset(
    {"fr", "en", "api", "login", "signup", "forgot-password", "reset-password", "invitations"}
)


def slugify(name: str) -> str:
    ascii_name = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", ascii_name.lower()).strip("-")[:60].strip("-")


def normalize_roles(roles: list[str]) -> tuple[str, ...]:
    unique = tuple(dict.fromkeys(roles))
    if not unique or not set(unique) <= VALID_ROLES:
        raise ValueError("Rôles invalides.")
    return unique


@dataclass(frozen=True)
class MemberState:
    membership_id: UUID
    roles: frozenset[str]
    active: bool

    @property
    def is_active_admin(self) -> bool:
        return self.active and "admin" in self.roles


def keeps_an_admin(members: list[MemberState], changed: MemberState) -> bool:
    """Une organisation doit toujours garder au moins un Admin actif."""
    after = [changed if m.membership_id == changed.membership_id else m for m in members]
    return any(m.is_active_admin for m in after)
