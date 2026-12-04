from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.rulebook.domain import Severity, VersionStatus


class RuleIn(BaseModel):
    category: str = Field(min_length=1, max_length=100)
    name: str = Field(min_length=1, max_length=200)
    severity: Severity
    description: str = Field(default="", max_length=2000)
    examples: list[str] = Field(default_factory=list, max_length=10)
    amount: int | None = Field(default=None, gt=0, le=10_000_000_000)
    late_from_days: int | None = Field(default=None, ge=1, le=365)
    late_to_days: int | None = Field(default=None, ge=1, le=365)


class RuleOut(RuleIn):
    id: UUID
    version_id: UUID


class DraftIn(BaseModel):
    """Point de départ d'un brouillon : la version en vigueur, le barème Émetis ou une page vide."""

    source: Literal["latest", "emetis", "empty"] = "latest"


class DraftUpdate(BaseModel):
    effective_from: date | None = None
    notes: str = Field(default="", max_length=4000)
    rules: list[RuleIn] = Field(max_length=200)


class VersionOut(BaseModel):
    id: UUID
    number: int
    status: VersionStatus
    effective_from: date | None
    notes: str
    created_by: UUID
    created_at: datetime
    published_by: UUID | None
    published_at: datetime | None
    rules: list[RuleOut]


class RulebookOut(BaseModel):
    current: VersionOut | None  # en vigueur aujourd'hui
    upcoming: VersionOut | None  # publiée, date d'effet future
    draft: VersionOut | None
    history: list[VersionOut]  # toutes les versions publiées, la plus récente d'abord
