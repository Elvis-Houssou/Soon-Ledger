from collections.abc import AsyncIterator
from datetime import datetime
from typing import Annotated
from uuid import UUID

import uuid_utils
from fastapi import Depends
from sqlalchemy import DateTime, MetaData, func, text
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from soon_ledger.core.config import get_settings

NAMING = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


def uuid7() -> UUID:
    return UUID(str(uuid_utils.uuid7()))


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING)


class IdMixin:
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid7)


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )


engine = create_async_engine(get_settings().database_url, pool_pre_ping=True)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)


async def get_session() -> AsyncIterator[AsyncSession]:
    """Une transaction par requête : validée si la requête réussit, annulée sinon."""
    async with SessionLocal() as session, session.begin():
        yield session


# scope="function" : la transaction est validée AVANT l'envoi de la réponse,
# donc un 200 ne peut jamais masquer un échec d'écriture.
DbSession = Annotated[AsyncSession, Depends(get_session, scope="function")]


async def set_request_context(
    session: AsyncSession, organization_id: UUID | None, user_id: UUID | None
) -> None:
    """Pose le contexte RLS pour la transaction courante (portée locale à la transaction)."""
    await session.execute(
        text("SELECT set_config('app.org_id', :org, true), set_config('app.user_id', :usr, true)"),
        {"org": str(organization_id or ""), "usr": str(user_id or "")},
    )
