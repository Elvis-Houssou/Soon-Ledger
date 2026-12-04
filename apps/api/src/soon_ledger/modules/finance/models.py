"""Journal financier et clôtures mensuelles : ajout seul (trigger SQL), sous RLS (ADR 005, 006)."""

from datetime import date, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import (
    BigInteger,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin
from soon_ledger.modules.finance.domain import EventKind, Overflow


def _enum(e: type, name: str) -> Enum:
    return Enum(e, name=name, values_callable=lambda x: [m.value for m in x])


class FinanceSettings(IdMixin, Base):
    """Réglages du module : une ligne par changement (la plus récente fait foi)."""

    __tablename__ = "finance_settings"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    monthly_cap: Mapped[int | None] = mapped_column(BigInteger)
    overflow: Mapped[Overflow] = mapped_column(_enum(Overflow, "finance_overflow"))
    fund_share_pct: Mapped[int] = mapped_column(SmallInteger)
    created_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class FinancialEvent(IdMixin, Base):
    """Jamais modifié ni supprimé : une erreur se corrige par une écriture inverse."""

    __tablename__ = "financial_event"
    __table_args__ = (UniqueConstraint("organization_id", "idempotency_key"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    person_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"), index=True)
    kind: Mapped[EventKind] = mapped_column(_enum(EventKind, "financial_event_kind"))
    amount: Mapped[int] = mapped_column(BigInteger)
    month: Mapped[date] = mapped_column(Date, index=True)
    breach_id: Mapped[UUID | None] = mapped_column(ForeignKey("breach.id"))
    cancels_id: Mapped[UUID | None] = mapped_column(ForeignKey("financial_event.id"), unique=True)
    reference: Mapped[str | None] = mapped_column(String(200))
    note: Mapped[str] = mapped_column(Text, server_default="")
    file_id: Mapped[UUID | None] = mapped_column(ForeignKey("stored_file.id"))
    idempotency_key: Mapped[str] = mapped_column(String(100))
    created_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class MonthClose(IdMixin, Base):
    """Instantané figé d'un mois clôturé (récapitulatif par personne et répartition)."""

    __tablename__ = "finance_month_close"
    __table_args__ = (UniqueConstraint("organization_id", "month"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    month: Mapped[date] = mapped_column(Date)
    snapshot: Mapped[dict[str, Any]] = mapped_column(JSONB)
    closed_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    closed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
