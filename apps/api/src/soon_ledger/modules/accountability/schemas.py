from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.accountability.domain import BreachStatus, Outcome
from soon_ledger.modules.rulebook.public import Severity


class BreachIn(BaseModel):
    person_id: UUID
    rule_id: UUID
    task_id: UUID | None = None
    facts: str = Field(min_length=1, max_length=4000)
    occurred_at: datetime | None = None  # par défaut : maintenant


class RuleBrief(BaseModel):
    id: UUID
    category: str
    name: str
    severity: Severity
    description: str
    amount: int | None
    version_number: int


class FileBrief(BaseModel):
    id: UUID
    filename: str
    content_type: str
    size: int


class JustificationIn(BaseModel):
    text: str = Field(min_length=1, max_length=4000)
    file_ids: list[UUID] = Field(default_factory=list, max_length=10)


class JustificationOut(BaseModel):
    id: UUID
    author_id: UUID
    text: str
    files: list[FileBrief]
    created_at: datetime


class DecisionIn(BaseModel):
    outcome: Outcome
    reason: str = Field(min_length=1, max_length=2000)


class DecisionOut(BaseModel):
    id: UUID
    decider_id: UUID
    outcome: Outcome
    amount: int | None
    reason: str
    created_at: datetime


class WithdrawIn(BaseModel):
    reason: str = Field(min_length=1, max_length=2000)


class BreachItem(BaseModel):
    id: UUID
    person_id: UUID
    reported_by: UUID
    task_id: UUID | None
    rule: RuleBrief
    facts: str
    occurred_at: datetime
    created_at: datetime
    justification_due_at: datetime
    status: BreachStatus
    outcome: Outcome | None
    amount: int | None
    closed_at: datetime | None
    justifications_count: int
    decisions_count: int


class BreachDetail(BreachItem):
    withdrawn_reason: str | None
    justifications: list[JustificationOut]
    decisions: list[DecisionOut]
    warning_first: bool
    active_warning: bool  # un avertissement encore actif au moment des faits
    required_deciders: int | None  # connu dès la première décision
    allowed_outcomes: list[Outcome]  # pour la personne connectée (vide si elle ne décide pas)
    can_justify: bool
    can_decide: bool
    can_withdraw: bool


class Suggestion(BaseModel):
    """Retard constaté automatiquement : une proposition, jamais un manquement ouvert."""

    task_id: UUID
    person_id: UUID
    due_date: date
    days_late: int
    rule_id: UUID | None
