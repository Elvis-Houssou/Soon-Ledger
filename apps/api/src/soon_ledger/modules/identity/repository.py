"""Requêtes du module identity (tables globales, sans RLS)."""

from datetime import datetime
from uuid import UUID

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.modules.identity.models import (
    OAuthIdentity,
    PasswordReset,
    RefreshToken,
    UserAccount,
)


async def user_by_email(session: AsyncSession, email: str) -> UserAccount | None:
    return await session.scalar(select(UserAccount).where(UserAccount.email == email.lower()))


async def user_by_id(session: AsyncSession, user_id: UUID) -> UserAccount | None:
    return await session.get(UserAccount, user_id)


async def user_by_oauth(session: AsyncSession, provider: str, subject: str) -> UserAccount | None:
    return await session.scalar(
        select(UserAccount)
        .join(OAuthIdentity, OAuthIdentity.user_id == UserAccount.id)
        .where(OAuthIdentity.provider == provider, OAuthIdentity.subject == subject)
    )


async def refresh_by_hash(session: AsyncSession, token_hash: str) -> RefreshToken | None:
    return await session.scalar(
        select(RefreshToken).where(RefreshToken.token_hash == token_hash).with_for_update()
    )


async def revoke_family(session: AsyncSession, family_id: UUID, now: datetime) -> None:
    await session.execute(
        update(RefreshToken)
        .where(RefreshToken.family_id == family_id, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=now)
    )


async def revoke_all_for_user(session: AsyncSession, user_id: UUID, now: datetime) -> None:
    await session.execute(
        update(RefreshToken)
        .where(RefreshToken.user_id == user_id, RefreshToken.revoked_at.is_(None))
        .values(revoked_at=now)
    )


async def password_reset_by_hash(session: AsyncSession, token_hash: str) -> PasswordReset | None:
    return await session.scalar(
        select(PasswordReset).where(PasswordReset.token_hash == token_hash).with_for_update()
    )
