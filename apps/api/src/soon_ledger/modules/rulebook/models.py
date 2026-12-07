"""Versions du règlement et règles. Une version publiée est figée (trigger SQL). Sous RLS."""

from datetime import date, datetime
from uuid import UUID

from sqlalchemy import (
    ARRAY,
    BigInteger,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin
from soon_ledger.modules.rulebook.domain import Severity, VersionStatus


def _enum(e: type, name: str) -> Enum:
    return Enum(e, name=name, values_callable=lambda x: [m.value for m in x])


class RulebookVersion(IdMixin, Base):
    __tablename__ = "rulebook_version"
    __table_args__ = (UniqueConstraint("organization_id", "number"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    number: Mapped[int] = mapped_column(Integer)
    status: Mapped[VersionStatus] = mapped_column(
        _enum(VersionStatus, "rulebook_version_status"), server_default=VersionStatus.DRAFT.value
    )
    effective_from: Mapped[date | None] = mapped_column(Date)
    notes: Mapped[str] = mapped_column(Text, server_default="")
    created_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    published_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Rule(IdMixin, Base):
    __tablename__ = "rule"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    version_id: Mapped[UUID] = mapped_column(
        ForeignKey("rulebook_version.id", ondelete="CASCADE"), index=True
    )
    position: Mapped[int] = mapped_column(Integer)
    category: Mapped[str] = mapped_column(String(100))
    name: Mapped[str] = mapped_column(String(200))
    severity: Mapped[Severity] = mapped_column(_enum(Severity, "rule_severity"))
    description: Mapped[str] = mapped_column(Text, server_default="")
    examples: Mapped[list[str]] = mapped_column(ARRAY(Text), server_default="{}")
    amount: Mapped[int | None] = mapped_column(BigInteger)
    late_from_days: Mapped[int | None] = mapped_column(Integer)
    late_to_days: Mapped[int | None] = mapped_column(Integer)
