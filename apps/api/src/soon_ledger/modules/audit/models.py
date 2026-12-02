"""Journal d'audit chaîné, en ajout seul (trigger SQL), protégé par RLS."""

from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import DateTime, ForeignKey, String, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin


class AuditEvent(IdMixin, Base):
    __tablename__ = "audit_event"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    actor_user_id: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    action: Mapped[str] = mapped_column(String(80))  # ex. "membership.roles_changed"
    object_type: Mapped[str] = mapped_column(String(50))
    object_id: Mapped[UUID] = mapped_column()
    before: Mapped[dict[str, Any] | None] = mapped_column(JSONB)
    after: Mapped[dict[str, Any] | None] = mapped_column(JSONB)
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    # sha256(prev_hash + contenu canonique), par organisation
    prev_hash: Mapped[str | None] = mapped_column(String(64))
    hash: Mapped[str] = mapped_column(String(64))
