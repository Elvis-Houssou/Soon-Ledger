"""Notifications in-app et outbox des e-mails (ADR 010). Sous RLS."""

from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin


class Notification(IdMixin, Base):
    __tablename__ = "notification"
    # Un même rappel (J-1) n'est créé qu'une fois : le job reste relançable.
    __table_args__ = (UniqueConstraint("organization_id", "user_id", "dedupe_key"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    user_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"), index=True)
    kind: Mapped[str] = mapped_column(String(40))
    subject_type: Mapped[str] = mapped_column(String(20))  # task | breach
    subject_id: Mapped[UUID] = mapped_column()
    actor_id: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    data: Mapped[dict[str, Any]] = mapped_column(JSONB, server_default="{}")
    dedupe_key: Mapped[str | None] = mapped_column(String(120))
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class EmailOutbox(IdMixin, Base):
    """E-mail écrit dans la transaction de l'action, envoyé ensuite par le job send_outbox."""

    __tablename__ = "email_outbox"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    notification_id: Mapped[UUID] = mapped_column(ForeignKey("notification.id"))
    to_email: Mapped[str] = mapped_column(String(320))
    subject: Mapped[str] = mapped_column(String(300))
    body: Mapped[str] = mapped_column(Text)
    attempts: Mapped[int] = mapped_column(Integer, server_default="0")
    last_error: Mapped[str | None] = mapped_column(Text)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
