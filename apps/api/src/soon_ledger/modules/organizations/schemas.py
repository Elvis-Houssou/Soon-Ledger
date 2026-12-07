from datetime import date, datetime
from typing import Literal
from uuid import UUID
from zoneinfo import available_timezones

from pydantic import BaseModel, EmailStr, Field, field_validator

from soon_ledger.modules.organizations.domain import InvitationStatus

RoleName = Literal["admin", "decider", "manager", "member"]
Roles = list[RoleName]


class OrganizationOut(BaseModel):
    id: UUID
    name: str
    slug: str
    timezone: str
    currency: str
    working_days: list[int]
    holidays: list[date]
    finance_enabled: bool


class OrganizationUpdate(BaseModel):
    """Champs absents = inchangés."""

    name: str | None = Field(default=None, min_length=2, max_length=200)
    timezone: str | None = Field(default=None, max_length=64)
    currency: str | None = Field(default=None, pattern=r"^[A-Z]{3}$")
    working_days: list[int] | None = Field(default=None, min_length=1, max_length=7)
    holidays: list[date] | None = Field(default=None, max_length=100)

    @field_validator("timezone")
    @classmethod
    def _tz(cls, value: str | None) -> str | None:
        if value is not None and value not in available_timezones():
            raise ValueError("Fuseau horaire inconnu.")
        return value

    @field_validator("working_days")
    @classmethod
    def _days(cls, value: list[int] | None) -> list[int] | None:
        if value is not None and not all(1 <= d <= 7 for d in value):
            raise ValueError("Jours de 1 (lundi) à 7 (dimanche).")
        return sorted(set(value)) if value is not None else None

    @field_validator("holidays")
    @classmethod
    def _holidays(cls, value: list[date] | None) -> list[date] | None:
        return sorted(set(value)) if value is not None else None


class MemberOut(BaseModel):
    membership_id: UUID
    user_id: UUID
    full_name: str
    email: str
    roles: Roles
    status: Literal["active", "deactivated"]
    absent_from: date | None = None
    absent_to: date | None = None


class MemberUpdate(BaseModel):
    roles: Roles | None = Field(default=None, min_length=1)
    status: Literal["active", "deactivated"] | None = None


class InvitationCreate(BaseModel):
    email: EmailStr
    roles: Roles = Field(default_factory=lambda: ["member"], min_length=1)  # type: ignore[arg-type]


class InvitationOut(BaseModel):
    id: UUID
    email: str
    roles: Roles
    status: InvitationStatus
    created_at: datetime
    expires_at: datetime
