from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.finance.domain import EventKind, Overflow


class FinanceSettingsIn(BaseModel):
    monthly_cap: int | None = Field(default=None, ge=1, le=1_000_000_000)
    overflow: Overflow
    fund_share_pct: int = Field(ge=0, le=100)


class FinanceSettingsOut(FinanceSettingsIn):
    enabled: bool
    terms_accepted_at: datetime | None


class EnableIn(BaseModel):
    accept_terms: bool


class EventIn(BaseModel):
    person_id: UUID
    kind: Literal["recovery", "correction", "cancellation"]
    amount: int = Field(default=0, ge=-1_000_000_000, le=1_000_000_000)
    cancels_id: UUID | None = None
    reference: str | None = Field(default=None, max_length=200)
    note: str = Field(default="", max_length=2000)
    file_id: UUID | None = None


class EventOut(BaseModel):
    id: UUID
    person_id: UUID
    kind: EventKind
    amount: int
    month: date
    breach_id: UUID | None
    cancels_id: UUID | None
    cancelled: bool
    reference: str | None
    note: str
    file_id: UUID | None
    created_by: UUID | None
    created_at: datetime


class LineOut(BaseModel):
    person_id: UUID
    carry_in: int
    new_fines: int
    cancelled: int
    booked: int
    carry_out: int
    dropped: int
    debt_start: int
    recovered: int
    corrections: int
    debt_end: int


class DistributionOut(BaseModel):
    recovered: int
    fund: int
    people_share: int
    pending_in: int
    eligible: list[UUID]
    per_person: int
    pending_out: int


class MonthOut(BaseModel):
    month: date
    current_month: date
    closed: bool
    closed_at: datetime | None
    closed_by: UUID | None
    can_close: bool
    lines: list[LineOut]
    distribution: DistributionOut | None
    settings: FinanceSettingsIn


class OpeningBalance(BaseModel):
    person_id: UUID
    debt: int = Field(ge=0, le=1_000_000_000)
    pending: int = Field(default=0, ge=0, le=1_000_000_000)


class OpeningIn(BaseModel):
    balances: list[OpeningBalance] = Field(min_length=1, max_length=200)
    reference: str = Field(default="Solde d'ouverture (Notion)", min_length=1, max_length=200)
