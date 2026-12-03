"""Cas d'usage de l'identité : inscription, connexion, jetons, invitations, mot de passe."""

from dataclasses import dataclass
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.core.db import uuid7
from soon_ledger.core.errors import Conflict, DomainError, NotFound, Unauthorized
from soon_ledger.core.security import (
    AccessClaims,
    encode_access_token,
    hash_password,
    hash_token,
    new_opaque_token,
    verify_password,
)
from soon_ledger.modules.identity import repository as repo
from soon_ledger.modules.identity.domain import (
    PASSWORD_RESET_TTL,
    RefreshOutcome,
    refresh_outcome,
    refresh_ttl,
)
from soon_ledger.modules.identity.models import (
    OAuthIdentity,
    PasswordReset,
    RefreshToken,
    UserAccount,
)
from soon_ledger.modules.organizations import public as orgs


@dataclass(frozen=True)
class IssuedTokens:
    access_token: str
    refresh_token: str
    remember_me: bool


INVALID_CREDENTIALS = Unauthorized("INVALID_CREDENTIALS", "E-mail ou mot de passe incorrect.")


def _pick(
    memberships: list[orgs.MembershipView], preferred: UUID | None
) -> orgs.MembershipView | None:
    for m in memberships:
        if m.organization_id == preferred:
            return m
    return memberships[0] if memberships else None


async def _issue(
    session: AsyncSession,
    user: UserAccount,
    *,
    remember_me: bool,
    preferred_org: UUID | None = None,
    family_id: UUID | None = None,
    user_agent: str | None = None,
) -> tuple[IssuedTokens, RefreshToken]:
    now = clock.now()
    membership = _pick(await orgs.active_memberships(session, user.id), preferred_org)
    access = encode_access_token(
        AccessClaims(
            user_id=user.id,
            organization_id=membership.organization_id if membership else None,
            membership_id=membership.membership_id if membership else None,
            roles=membership.roles if membership else (),
            authz_version=membership.authz_version if membership else None,
        ),
        issued_at=now,
    )
    raw_refresh = new_opaque_token()
    record = RefreshToken(
        id=uuid7(),
        user_id=user.id,
        family_id=family_id or uuid7(),
        token_hash=hash_token(raw_refresh),
        organization_id=membership.organization_id if membership else None,
        remember_me=remember_me,
        created_at=now,
        expires_at=now + refresh_ttl(remember_me),
        user_agent=(user_agent or "")[:500] or None,
    )
    session.add(record)
    await session.flush()
    return IssuedTokens(access, raw_refresh, remember_me), record


async def _new_user(
    session: AsyncSession, *, email: str, full_name: str, password: str | None, verified: bool
) -> UserAccount:
    if await repo.user_by_email(session, email):
        raise Conflict(
            "EMAIL_ALREADY_REGISTERED",
            "Un compte existe déjà avec cet e-mail. Connectez-vous d'abord.",
        )
    user = UserAccount(
        id=uuid7(),
        email=email.lower(),
        full_name=full_name.strip(),
        password_hash=hash_password(password) if password else None,
        email_verified_at=clock.now() if verified else None,
    )
    session.add(user)
    await session.flush()
    return user


# --- Inscription et connexion ------------------------------------------------------


async def signup_organization(
    session: AsyncSession,
    *,
    organization_name: str,
    organization_slug: str,
    timezone: str,
    full_name: str,
    email: str,
    password: str,
    remember_me: bool,
    user_agent: str | None,
) -> IssuedTokens:
    user = await _new_user(
        session, email=email, full_name=full_name, password=password, verified=False
    )
    created = await orgs.create_organization(
        session,
        name=organization_name,
        slug=organization_slug,
        timezone=timezone,
        admin_user_id=user.id,
    )
    tokens, _ = await _issue(
        session,
        user,
        remember_me=remember_me,
        preferred_org=created.organization_id,
        user_agent=user_agent,
    )
    return tokens


async def login(
    session: AsyncSession, *, email: str, password: str, remember_me: bool, user_agent: str | None
) -> IssuedTokens:
    user = await repo.user_by_email(session, email)
    valid = verify_password(password, user.password_hash if user else None)
    if user is None or not valid or not user.is_active:
        raise INVALID_CREDENTIALS
    tokens, _ = await _issue(session, user, remember_me=remember_me, user_agent=user_agent)
    return tokens


async def refresh(
    session: AsyncSession, raw_token: str, user_agent: str | None
) -> IssuedTokens | None:
    """Renvoie de nouveaux jetons, ou None si le refresh est refusé.

    On ne lève pas d'erreur : la transaction doit être VALIDÉE pour que la révocation
    d'une famille compromise soit bien enregistrée.
    """
    now = clock.now()
    current = await repo.refresh_by_hash(session, hash_token(raw_token))
    if current is None:
        return None
    outcome = refresh_outcome(
        expires_at=current.expires_at,
        revoked_at=current.revoked_at,
        replaced=current.replaced_by_id is not None,
        now=now,
    )
    if outcome is RefreshOutcome.REUSED:
        await repo.revoke_family(session, current.family_id, now)
    if outcome is not RefreshOutcome.VALID:
        return None
    user = await repo.user_by_id(session, current.user_id)
    if user is None or not user.is_active:
        await repo.revoke_family(session, current.family_id, now)
        return None
    tokens, replacement = await _issue(
        session,
        user,
        remember_me=current.remember_me,
        preferred_org=current.organization_id,
        family_id=current.family_id,
        user_agent=user_agent,
    )
    current.revoked_at = now
    current.replaced_by_id = replacement.id
    return tokens


async def switch_organization(
    session: AsyncSession, raw_refresh: str | None, user_id: UUID, organization_id: UUID
) -> IssuedTokens | None:
    memberships = await orgs.active_memberships(session, user_id)
    if not any(m.organization_id == organization_id for m in memberships):
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    current = await repo.refresh_by_hash(session, hash_token(raw_refresh)) if raw_refresh else None
    if current is None or current.user_id != user_id:
        return None
    current.organization_id = organization_id
    return await refresh(session, raw_refresh or "", None)


async def logout(session: AsyncSession, raw_refresh: str | None) -> None:
    if not raw_refresh:
        return
    current = await repo.refresh_by_hash(session, hash_token(raw_refresh))
    if current is not None:
        await repo.revoke_family(session, current.family_id, clock.now())


async def logout_everywhere(session: AsyncSession, user_id: UUID) -> None:
    await repo.revoke_all_for_user(session, user_id, clock.now())


# --- Invitations -------------------------------------------------------------------


async def accept_invitation(
    session: AsyncSession,
    *,
    token: str,
    current_user_id: UUID | None,
    full_name: str | None,
    password: str | None,
    remember_me: bool,
    user_agent: str | None,
) -> IssuedTokens:
    preview = await orgs.preview_invitation(session, token)
    if current_user_id is not None:
        user = await repo.user_by_id(session, current_user_id)
        if user is None:
            raise Unauthorized("AUTH_REQUIRED", "Connexion requise.")
    else:
        if await repo.user_by_email(session, preview.email):
            raise Conflict(
                "ACCOUNT_EXISTS_LOGIN_FIRST",
                "Un compte existe déjà avec cet e-mail : connectez-vous pour accepter.",
            )
        if not full_name or not password:
            raise DomainError("ACCOUNT_DETAILS_REQUIRED", "Nom et mot de passe requis.")
        # L'e-mail est prouvé : le lien a été reçu à cette adresse.
        user = await _new_user(
            session, email=preview.email, full_name=full_name, password=password, verified=True
        )
    joined = await orgs.accept_invitation(
        session, token=token, user_id=user.id, user_email=user.email
    )
    tokens, _ = await _issue(
        session,
        user,
        remember_me=remember_me,
        preferred_org=joined.organization_id,
        user_agent=user_agent,
    )
    return tokens


# --- Mot de passe oublié -------------------------------------------------------------


async def request_password_reset(session: AsyncSession, email: str) -> str | None:
    """Renvoie le jeton à envoyer par e-mail, ou None (réponse identique dans les deux cas)."""
    user = await repo.user_by_email(session, email)
    if user is None or not user.is_active:
        return None
    token = new_opaque_token()
    now = clock.now()
    session.add(
        PasswordReset(
            user_id=user.id,
            token_hash=hash_token(token),
            created_at=now,
            expires_at=now + PASSWORD_RESET_TTL,
        )
    )
    await session.flush()
    return token


async def reset_password(session: AsyncSession, token: str, new_password: str) -> None:
    now = clock.now()
    reset = await repo.password_reset_by_hash(session, hash_token(token))
    if reset is None or reset.used_at is not None or now >= reset.expires_at:
        raise DomainError("RESET_TOKEN_INVALID", "Lien expiré ou déjà utilisé.")
    user = await repo.user_by_id(session, reset.user_id)
    if user is None:  # incohérence impossible (clé étrangère)
        raise RuntimeError("user introuvable")
    user.password_hash = hash_password(new_password)
    user.email_verified_at = user.email_verified_at or now
    reset.used_at = now
    # Un mot de passe changé déconnecte tous les appareils.
    await repo.revoke_all_for_user(session, user.id, now)


# --- Google --------------------------------------------------------------------------


async def user_from_google(
    session: AsyncSession, *, subject: str, email: str, full_name: str, create: bool
) -> UserAccount | None:
    """Retrouve (ou crée si `create`) le compte lié à une identité Google vérifiée."""
    user = await repo.user_by_oauth(session, "google", subject)
    if user is None:
        user = await repo.user_by_email(session, email)
        if user is None and create:
            user = await _new_user(
                session, email=email, full_name=full_name, password=None, verified=True
            )
        if user is not None:
            session.add(OAuthIdentity(user_id=user.id, provider="google", subject=subject))
            user.email_verified_at = user.email_verified_at or clock.now()
            await session.flush()
    return user if user is None or user.is_active else None


async def signup_with_google(
    session: AsyncSession,
    *,
    user: UserAccount,
    organization_name: str,
    organization_slug: str,
    timezone: str,
    remember_me: bool,
) -> IssuedTokens:
    created = await orgs.create_organization(
        session,
        name=organization_name,
        slug=organization_slug,
        timezone=timezone,
        admin_user_id=user.id,
    )
    tokens, _ = await _issue(
        session, user, remember_me=remember_me, preferred_org=created.organization_id
    )
    return tokens


async def login_existing(
    session: AsyncSession, user: UserAccount, remember_me: bool
) -> IssuedTokens:
    tokens, _ = await _issue(session, user, remember_me=remember_me)
    return tokens


async def accept_invitation_as(
    session: AsyncSession, *, user: UserAccount, token: str, remember_me: bool
) -> IssuedTokens:
    joined = await orgs.accept_invitation(
        session, token=token, user_id=user.id, user_email=user.email
    )
    tokens, _ = await _issue(
        session, user, remember_me=remember_me, preferred_org=joined.organization_id
    )
    return tokens
