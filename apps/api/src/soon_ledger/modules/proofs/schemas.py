from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.proofs.domain import (
    GroupLogic,
    ProofKind,
    RequirementStatus,
    ReviewOutcome,
)


class RequirementIn(BaseModel):
    kind: ProofKind
    label: str = Field(min_length=1, max_length=200)
    instructions: str = Field(default="", max_length=1000)
    items: list[str] = Field(default_factory=list, max_length=30)


class GroupIn(BaseModel):
    logic: GroupLogic
    optional: bool = False
    requirements: list[RequirementIn] = Field(min_length=1, max_length=20)


class ProofsIn(BaseModel):
    groups: list[GroupIn] = Field(max_length=10)


class ProofContentIn(BaseModel):
    url: str | None = Field(default=None, max_length=2000)
    text: str | None = Field(default=None, max_length=5000)
    file_id: UUID | None = None
    checked: list[str] = Field(default_factory=list, max_length=30)


class AlternativeIn(RequirementIn):
    justification: str = Field(min_length=1, max_length=500)


class DecisionIn(BaseModel):
    accept: bool
    reason: str | None = Field(default=None, max_length=500)


class SubmitIn(BaseModel):
    message: str = Field(default="", max_length=2000)


class ReviewIn(BaseModel):
    outcome: ReviewOutcome
    reason: str | None = Field(default=None, max_length=2000)


class FileRef(BaseModel):
    id: UUID
    filename: str
    content_type: str
    size: int


class ProofSubmissionOut(BaseModel):
    id: UUID
    submitted_by: UUID
    url: str | None
    text: str | None
    file: FileRef | None
    checked: list[str]
    created_at: datetime


class RequirementOut(BaseModel):
    id: UUID
    kind: ProofKind
    label: str
    instructions: str
    items: list[str]
    status: RequirementStatus
    replaces_id: UUID | None
    proposed_by: UUID | None
    justification: str | None
    decided_by: UUID | None
    decided_at: datetime | None
    refusal_reason: str | None
    created_at: datetime
    submissions: list[ProofSubmissionOut]  # la plus récente d'abord
    fulfilled: bool


class GroupOut(BaseModel):
    id: UUID
    logic: GroupLogic
    optional: bool
    done: bool
    requirements: list[RequirementOut]


class TaskSubmissionOut(BaseModel):
    id: UUID
    version: int
    message: str
    submitted_by: UUID
    created_at: datetime


class ReviewOut(BaseModel):
    id: UUID
    version: int
    reviewer_id: UUID
    outcome: ReviewOutcome
    reason: str | None
    created_at: datetime


class ProofsOut(BaseModel):
    groups: list[GroupOut]
    complete: bool
    submissions: list[TaskSubmissionOut]  # la plus récente d'abord
    reviews: list[ReviewOut]  # la plus récente d'abord


class ProofSummary(BaseModel):
    task_id: UUID
    done: int
    total: int


class QueueItem(BaseModel):
    task_id: UUID
    version: int
    message: str
    submitted_at: datetime
    done: int
    total: int


class PendingAlternative(BaseModel):
    task_id: UUID
    requirement_id: UUID
    original_label: str
    label: str
    kind: ProofKind
    justification: str
    proposed_by: UUID
    created_at: datetime


class ReviewedItem(ReviewOut):
    task_id: UUID


class WeekStats(BaseModel):
    validated: int
    changes_requested: int
    average_hours: float | None


class ReviewBoard(BaseModel):
    to_review: list[QueueItem]
    alternatives: list[PendingAlternative]
    reviewed: list[ReviewedItem]  # mes revues récentes, la plus récente d'abord
    week: WeekStats
