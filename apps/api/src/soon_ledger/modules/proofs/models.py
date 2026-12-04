"""Preuves attendues, alternatives, preuves soumises, soumissions et revues. Tables sous RLS."""

from datetime import datetime
from uuid import UUID

from sqlalchemy import ARRAY, Boolean, DateTime, Enum, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin
from soon_ledger.modules.proofs.domain import (
    GroupLogic,
    ProofKind,
    RequirementStatus,
    ReviewOutcome,
)


def _enum(e: type, name: str) -> Enum:
    return Enum(e, name=name, values_callable=lambda x: [m.value for m in x])


def _created() -> Mapped[datetime]:
    return mapped_column(DateTime(timezone=True), server_default=func.now())


class ProofGroup(IdMixin, Base):
    __tablename__ = "proof_group"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    logic: Mapped[GroupLogic] = mapped_column(_enum(GroupLogic, "proof_group_logic"))
    optional: Mapped[bool] = mapped_column(Boolean, server_default="false")
    position: Mapped[int] = mapped_column(Integer)


class ProofRequirement(IdMixin, Base):
    __tablename__ = "proof_requirement"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    group_id: Mapped[UUID] = mapped_column(ForeignKey("proof_group.id", ondelete="CASCADE"))
    kind: Mapped[ProofKind] = mapped_column(_enum(ProofKind, "proof_kind"))
    label: Mapped[str] = mapped_column(String(200))
    instructions: Mapped[str] = mapped_column(Text, server_default="")
    items: Mapped[list[str]] = mapped_column(ARRAY(Text), server_default="{}")
    status: Mapped[RequirementStatus] = mapped_column(
        _enum(RequirementStatus, "proof_requirement_status"),
        server_default=RequirementStatus.REQUIRED.value,
    )
    position: Mapped[int] = mapped_column(Integer)
    # Alternative : l'exigence remplacée, qui la propose et pourquoi, la décision.
    replaces_id: Mapped[UUID | None] = mapped_column(ForeignKey("proof_requirement.id"))
    proposed_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    justification: Mapped[str | None] = mapped_column(Text)
    decided_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    decided_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    refusal_reason: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = _created()


class ProofSubmission(IdMixin, Base):
    """Jamais modifiée : une nouvelle version est une nouvelle ligne."""

    __tablename__ = "proof_submission"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    requirement_id: Mapped[UUID] = mapped_column(ForeignKey("proof_requirement.id"))
    submitted_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    url: Mapped[str | None] = mapped_column(Text)
    text: Mapped[str | None] = mapped_column(Text)
    file_id: Mapped[UUID | None] = mapped_column(ForeignKey("stored_file.id"))
    checked: Mapped[list[str]] = mapped_column(ARRAY(Text), server_default="{}")
    created_at: Mapped[datetime] = _created()


class TaskSubmission(IdMixin, Base):
    """Une soumission pour validation (v1, v2…) avec le message de l'assigné."""

    __tablename__ = "task_submission"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    version: Mapped[int] = mapped_column(Integer)
    message: Mapped[str] = mapped_column(Text, server_default="")
    submitted_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    created_at: Mapped[datetime] = _created()


class Review(IdMixin, Base):
    __tablename__ = "review"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    version: Mapped[int] = mapped_column(Integer)
    reviewer_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    outcome: Mapped[ReviewOutcome] = mapped_column(_enum(ReviewOutcome, "review_outcome"))
    reason: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = _created()
