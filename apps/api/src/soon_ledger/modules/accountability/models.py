"""Manquements, justifications et décisions. Justifications et décisions : ajout seul. Sous RLS."""

from datetime import datetime
from uuid import UUID

from sqlalchemy import ARRAY, BigInteger, DateTime, Enum, ForeignKey, Text, UniqueConstraint, func
from sqlalchemy import Uuid as SaUuid
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin
from soon_ledger.modules.accountability.domain import BreachStatus, Outcome


def _enum(e: type, name: str) -> Enum:
    return Enum(e, name=name, values_callable=lambda x: [m.value for m in x])


def _created() -> Mapped[datetime]:
    return mapped_column(DateTime(timezone=True), server_default=func.now())


class Breach(IdMixin, Base):
    """Manquement potentiel : il garde la règle, la version du règlement et la politique du jour."""

    __tablename__ = "breach"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    person_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"), index=True)
    task_id: Mapped[UUID | None] = mapped_column(ForeignKey("task.id"), index=True)
    rule_id: Mapped[UUID] = mapped_column(ForeignKey("rule.id"))
    rulebook_version_id: Mapped[UUID] = mapped_column(ForeignKey("rulebook_version.id"))
    policy_version_id: Mapped[UUID] = mapped_column(ForeignKey("policy_version.id"))
    facts: Mapped[str] = mapped_column(Text)
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    reported_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    justification_due_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    status: Mapped[BreachStatus] = mapped_column(
        _enum(BreachStatus, "breach_status"), server_default=BreachStatus.AWAITING.value
    )
    outcome: Mapped[Outcome | None] = mapped_column(_enum(Outcome, "breach_outcome"))
    amount: Mapped[int | None] = mapped_column(BigInteger)
    closed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    withdrawn_reason: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = _created()


class Justification(IdMixin, Base):
    __tablename__ = "breach_justification"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    breach_id: Mapped[UUID] = mapped_column(ForeignKey("breach.id"), index=True)
    author_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    text: Mapped[str] = mapped_column(Text)
    file_ids: Mapped[list[UUID]] = mapped_column(ARRAY(SaUuid), server_default="{}")
    created_at: Mapped[datetime] = _created()


class Decision(IdMixin, Base):
    """La décision motivée d'un décideur ; deux lignes quand la politique exige deux décideurs."""

    __tablename__ = "breach_decision"
    __table_args__ = (UniqueConstraint("breach_id", "decider_id"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    breach_id: Mapped[UUID] = mapped_column(ForeignKey("breach.id"), index=True)
    decider_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    outcome: Mapped[Outcome] = mapped_column(_enum(Outcome, "breach_outcome"))
    amount: Mapped[int | None] = mapped_column(BigInteger)
    reason: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = _created()
