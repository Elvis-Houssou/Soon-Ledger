from datetime import date, datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.work.domain import Priority, ProjectStatus, TaskStatus

Title = Field(min_length=1, max_length=200)
Reason = Field(min_length=3, max_length=2000)


class WorkAreaIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)


class WorkAreaOut(BaseModel):
    id: UUID
    name: str


class ProjectIn(BaseModel):
    name: str = Title
    description: str = Field(default="", max_length=10_000)
    owner_id: UUID | None = None  # défaut : la personne qui crée
    member_ids: list[UUID] = Field(default_factory=list)
    start_date: date | None = None
    end_date: date | None = None


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=10_000)
    owner_id: UUID | None = None
    member_ids: list[UUID] | None = None
    status: ProjectStatus | None = None
    start_date: date | None = None
    end_date: date | None = None


class ProjectOut(BaseModel):
    id: UUID
    name: str
    description: str
    owner_id: UUID
    member_ids: list[UUID]
    status: ProjectStatus
    start_date: date | None
    end_date: date | None
    created_at: datetime


class TaskIn(BaseModel):
    title: str = Title
    assignee_id: UUID
    due_date: date
    priority: Priority = Priority.NORMAL
    description: str = Field(default="", max_length=10_000)
    criteria: list[str] = Field(default_factory=list, max_length=30)
    reviewer_id: UUID | None = None
    project_id: UUID | None = None
    work_area_id: UUID | None = None


class TaskUpdate(BaseModel):
    """Seuls les champs envoyés changent ; `null` vide un champ facultatif."""

    title: str | None = Field(default=None, min_length=1, max_length=200)
    assignee_id: UUID | None = None
    due_date: date | None = None
    priority: Priority | None = None
    description: str | None = Field(default=None, max_length=10_000)
    criteria: list[str] | None = Field(default=None, max_length=30)
    reviewer_id: UUID | None = None
    project_id: UUID | None = None
    work_area_id: UUID | None = None


class StatusChange(BaseModel):
    status: TaskStatus
    reason: str | None = Field(default=None, max_length=2000)


class BlockerIn(BaseModel):
    reason: str = Reason


class CommentIn(BaseModel):
    body: str = Field(min_length=1, max_length=5000)


class BlockerOut(BaseModel):
    id: UUID
    reason: str
    raised_by: UUID
    raised_at: datetime
    lifted_by: UUID | None
    lifted_at: datetime | None


class TaskOut(BaseModel):
    id: UUID
    title: str
    description: str
    criteria: list[str]
    assignee_id: UUID
    created_by: UUID
    assigned_by: UUID
    assigned_at: datetime
    reviewer_id: UUID | None
    due_date: date
    priority: Priority
    status: TaskStatus
    is_overdue: bool
    project_id: UUID | None
    work_area_id: UUID | None
    started_at: datetime | None
    validated_at: datetime | None
    validated_by: UUID | None
    cancel_reason: str | None
    created_at: datetime
    updated_at: datetime
    comments_count: int
    open_blocker: BlockerOut | None


class CommentOut(BaseModel):
    id: UUID
    author_id: UUID
    body: str
    created_at: datetime


class TaskEventOut(BaseModel):
    id: UUID
    actor_id: UUID
    kind: str
    data: dict[str, Any]
    occurred_at: datetime
