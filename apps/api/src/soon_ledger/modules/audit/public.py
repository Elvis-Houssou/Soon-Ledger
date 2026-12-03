"""Interface publique du module audit : la seule porte d'entrée pour les autres modules."""

from typing import Any
from uuid import UUID

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.modules.audit.domain import chain_hash
from soon_ledger.modules.audit.models import AuditEvent


async def record(
    session: AsyncSession,
    *,
    organization_id: UUID,
    actor_user_id: UUID | None,
    action: str,
    object_type: str,
    object_id: UUID,
    before: dict[str, Any] | None = None,
    after: dict[str, Any] | None = None,
) -> None:
    """Ajoute un événement d'audit dans la transaction courante (contexte RLS déjà posé)."""
    # Sérialise les écritures d'audit d'une même organisation : la chaîne ne peut pas bifurquer.
    await session.execute(
        text("SELECT pg_advisory_xact_lock(hashtext(:org))"), {"org": str(organization_id)}
    )
    prev_hash = await session.scalar(
        select(AuditEvent.hash)
        .where(AuditEvent.organization_id == organization_id)
        .order_by(AuditEvent.occurred_at.desc(), AuditEvent.id.desc())
        .limit(1)
    )
    occurred_at = clock.now()
    session.add(
        AuditEvent(
            organization_id=organization_id,
            actor_user_id=actor_user_id,
            action=action,
            object_type=object_type,
            object_id=object_id,
            before=before,
            after=after,
            occurred_at=occurred_at,
            prev_hash=prev_hash,
            hash=chain_hash(
                prev_hash,
                organization_id=organization_id,
                actor_user_id=actor_user_id,
                action=action,
                object_type=object_type,
                object_id=object_id,
                before=before,
                after=after,
                occurred_at=occurred_at,
            ),
        )
    )
    await session.flush()
