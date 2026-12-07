"""Contexte de requête : qui appelle, pour quelle organisation, avec quels rôles (ADR 004, 005)."""

from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

from fastapi import Depends, Request
from sqlalchemy import text

from soon_ledger.core.config import get_settings
from soon_ledger.core.db import DbSession, set_request_context
from soon_ledger.core.errors import Forbidden, NotFound, Unauthorized
from soon_ledger.core.security import AccessClaims, InvalidAccessToken, decode_access_token

ACCESS_COOKIE = "sl_access"


def read_access_claims(request: Request) -> AccessClaims | None:
    token = request.cookies.get(ACCESS_COOKIE)
    if not token:
        return None
    try:
        return decode_access_token(token)
    except InvalidAccessToken:
        return None


def require_claims(request: Request) -> AccessClaims:
    claims = read_access_claims(request)
    if claims is None:
        raise Unauthorized("AUTH_REQUIRED", "Connexion requise.")
    return claims


Claims = Annotated[AccessClaims, Depends(require_claims)]


@dataclass(frozen=True)
class RequestContext:
    user_id: UUID
    organization_id: UUID
    membership_id: UUID
    roles: frozenset[str]

    def has_any(self, *roles: str) -> bool:
        return bool(self.roles.intersection(roles))

    def require_any(self, *roles: str) -> None:
        if not self.has_any(*roles):
            raise Forbidden("ROLE_REQUIRED", "Votre rôle ne permet pas cette action.")


async def get_context(claims: Claims, session: DbSession) -> RequestContext:
    """Vérifie en base, à chaque requête, que les droits du JWT sont toujours valables.

    Une lecture par clé primaire : la révocation (rôle retiré, membre désactivé) est immédiate,
    y compris avec plusieurs instances de l'API.
    """
    if claims.organization_id is None or claims.membership_id is None:
        raise Forbidden("NO_ACTIVE_ORGANIZATION", "Aucune organisation active.")
    await set_request_context(session, claims.organization_id, claims.user_id)
    row = (
        await session.execute(
            text(
                "SELECT m.roles::text[] AS roles, m.status::text AS status, m.authz_version, "
                "u.totp_enabled_at IS NOT NULL AS mfa "
                "FROM membership m JOIN user_account u ON u.id = m.user_id "
                "WHERE m.id = :mid AND m.user_id = :uid"
            ),
            {"mid": claims.membership_id, "uid": claims.user_id},
        )
    ).one_or_none()
    if row is None or row.status != "active" or row.authz_version != claims.authz_version:
        # Le front renouvelle alors le JWT via /auth/refresh.
        raise Unauthorized("TOKEN_STALE", "Vos droits ont changé : reconnexion automatique.")
    if "admin" in row.roles and not row.mfa and get_settings().require_admin_2fa:
        # Le front envoie alors la personne configurer sa double vérification.
        raise Forbidden("MFA_SETUP_REQUIRED", "Activez la double vérification pour continuer.")
    return RequestContext(
        user_id=claims.user_id,
        organization_id=claims.organization_id,
        membership_id=claims.membership_id,
        roles=frozenset(row.roles),
    )


Context = Annotated[RequestContext, Depends(get_context)]


async def get_org_context(org_id: UUID, ctx: Context) -> RequestContext:
    """Routes /orgs/{org_id}/… : l'organisation du chemin doit être l'organisation active."""
    if org_id != ctx.organization_id:
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    return ctx


OrgContext = Annotated[RequestContext, Depends(get_org_context)]
