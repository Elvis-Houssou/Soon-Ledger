"""Projets, domaines, tâches, commentaires, blocages, historique. Tables protégées par RLS."""

from datetime import date, datetime
from typing import Any
from uuid import UUID

from sqlalchemy import (
    ARRAY,
    CheckConstraint,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Index,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin, TimestampMixin
from soon_ledger.modules.work.domain import Priority, ProjectStatus, TaskStatus


def _enum(e: type, name: str) -> Enum:
    return Enum(e, name=name, values_callable=lambda x: [m.value for m in x])


class WorkArea(IdMixin, TimestampMixin, Base):
    __tablename__ = "work_area"
    __table_args__ = (UniqueConstraint("organization_id", "name"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    name: Mapped[str] = mapped_column(String(80))


class Project(IdMixin, TimestampMixin, Base):
    __tablename__ = "project"
    __table_args__ = (
        CheckConstraint(
            "start_date IS NULL OR end_date IS NULL OR start_date <= end_date", name="date_range"
        ),
    )

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    name: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, server_default="")
    owner_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    status: Mapped[ProjectStatus] = mapped_column(
        _enum(ProjectStatus, "project_status"), server_default=ProjectStatus.ACTIVE.value
    )
    start_date: Mapped[date | None] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date)
    created_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))


class ProjectMember(IdMixin, Base):
    __tablename__ = "project_member"
    __table_args__ = (UniqueConstraint("project_id", "user_id"),)

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    project_id: Mapped[UUID] = mapped_column(ForeignKey("project.id", ondelete="CASCADE"))
    user_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))


class Task(IdMixin, TimestampMixin, Base):
    __tablename__ = "task"
    __table_args__ = (
        Index("ix_task_org_status", "organization_id", "status"),
        Index("ix_task_org_assignee", "organization_id", "assignee_id"),
        CheckConstraint(
            "status <> 'cancelled' OR cancel_reason IS NOT NULL", name="cancel_has_reason"
        ),
    )

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, server_default="")
    criteria: Mapped[list[str]] = mapped_column(ARRAY(Text), server_default="{}")
    assignee_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    created_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    # Chaque (ré)assignation : qui, quand (le « à qui » est assignee_id, l'historique garde tout).
    assigned_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    assigned_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    reviewer_id: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    due_date: Mapped[date] = mapped_column(Date)
    priority: Mapped[Priority] = mapped_column(
        _enum(Priority, "task_priority"), server_default=Priority.NORMAL.value
    )
    status: Mapped[TaskStatus] = mapped_column(
        _enum(TaskStatus, "task_status"), server_default=TaskStatus.TODO.value
    )
    project_id: Mapped[UUID | None] = mapped_column(ForeignKey("project.id"), index=True)
    work_area_id: Mapped[UUID | None] = mapped_column(ForeignKey("work_area.id"))
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    validated_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    validated_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    cancel_reason: Mapped[str | None] = mapped_column(Text)


class TaskComment(IdMixin, Base):
    """Jamais modifié ni supprimé : la discussion fait partie du dossier."""

    __tablename__ = "task_comment"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    author_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    body: Mapped[str] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class TaskBlocker(IdMixin, Base):
    __tablename__ = "task_blocker"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    reason: Mapped[str] = mapped_column(Text)
    raised_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    raised_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    lifted_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))
    lifted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class TaskEvent(IdMixin, Base):
    """Historique lisible de la tâche, en ajout seul (l'audit chaîné garde la preuve)."""

    __tablename__ = "task_event"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"))
    task_id: Mapped[UUID] = mapped_column(ForeignKey("task.id"), index=True)
    actor_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    kind: Mapped[str] = mapped_column(String(40))
    data: Mapped[dict[str, Any]] = mapped_column(JSONB, server_default="{}")
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
