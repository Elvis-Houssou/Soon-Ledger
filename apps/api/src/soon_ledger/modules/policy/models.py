"""Versions de la politique de responsabilisation : ajout seul, sous RLS."""

from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import DateTime, Enum, ForeignKey, Integer, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin
from soon_ledger.modules.policy.domain import Template


class PolicyVersion(IdMixin, Base):
    """Jamais modifiée : un changement de réglages = une nouvelle version."""

    __tablename__ = "policy_version"
    __table_args__ = (UniqueConstraint("organization_id", "version"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    version: Mapped[int] = mapped_column(Integer)
    template: Mapped[Template] = mapped_column(
        Enum(Template, name="policy_template", values_callable=lambda e: [m.value for m in e])
    )
    settings: Mapped[dict[str, Any]] = mapped_column(JSONB)
    effective_from: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
