from typing import Literal
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field, field_validator

from soon_ledger.modules.identity.domain import password_problem

Password = str


def _check_password(value: str) -> str:
    problem = password_problem(value)
    if problem:
        raise ValueError(problem)
    return value


class SignupIn(BaseModel):
    organization_name: str = Field(min_length=2, max_length=200)
    organization_slug: str = Field(min_length=2, max_length=60)
    timezone: str = Field(default="UTC", max_length=64)
    full_name: str = Field(min_length=2, max_length=200)
    email: EmailStr
    password: Password
    remember_me: bool = False

    _pw = field_validator("password")(_check_password)


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)
    remember_me: bool = False


class SwitchOrganizationIn(BaseModel):
    organization_id: UUID


class AcceptInvitationIn(BaseModel):
    """Nom et mot de passe requis seulement si la personne n'a pas encore de compte."""

    full_name: str | None = Field(default=None, min_length=2, max_length=200)
    password: Password | None = None
    remember_me: bool = False

    @field_validator("password")
    @classmethod
    def _pw(cls, value: str | None) -> str | None:
        return _check_password(value) if value is not None else None


class ForgotPasswordIn(BaseModel):
    email: EmailStr


class ResetPasswordIn(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    password: Password

    _pw = field_validator("password")(_check_password)


class MembershipOut(BaseModel):
    membership_id: UUID
    organization_id: UUID
    organization_name: str
    organization_slug: str
    roles: list[str]


class MeOut(BaseModel):
    user_id: UUID
    email: str
    full_name: str
    has_password: bool
    two_factor_enabled: bool
    # Admin sans double vérification : l'application l'envoie la configurer.
    two_factor_required: bool
    active_organization_id: UUID | None
    memberships: list[MembershipOut]


class InvitationPreviewOut(BaseModel):
    organization_name: str
    email: str
    status: Literal["pending", "accepted", "revoked", "expired"]
    account_exists: bool


class MfaRequiredOut(BaseModel):
    mfa_required: Literal[True] = True


class CodeIn(BaseModel):
    code: str = Field(min_length=6, max_length=20)


class TwoFactorStatusOut(BaseModel):
    enabled: bool
    required: bool
    recovery_codes_left: int


class TwoFactorSetupOut(BaseModel):
    secret: str
    otpauth_uri: str


class RecoveryCodesOut(BaseModel):
    recovery_codes: list[str]
