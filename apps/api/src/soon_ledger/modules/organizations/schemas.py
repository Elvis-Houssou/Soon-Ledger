from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field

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
    finance_enabled: bool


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
