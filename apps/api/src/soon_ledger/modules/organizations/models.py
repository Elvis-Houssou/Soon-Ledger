"""Organisations, membres, invitations. Toutes ces tables sont protégées par RLS."""

import enum
from datetime import date, datetime
from uuid import UUID

from sqlalchemy import (
    ARRAY,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    SmallInteger,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin, TimestampMixin


class Role(enum.StrEnum):
    ADMIN = "admin"
    DECIDER = "decider"
    MANAGER = "manager"
    MEMBER = "member"


class MembershipStatus(enum.StrEnum):
    ACTIVE = "active"
    DEACTIVATED = "deactivated"


role_enum = Enum(Role, name="member_role", values_callable=lambda e: [m.value for m in e])


class Organization(IdMixin, TimestampMixin, Base):
    __tablename__ = "organization"
    __table_args__ = (CheckConstraint("slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name="slug_format"),)

    name: Mapped[str] = mapped_column(String(200))
    slug: Mapped[str] = mapped_column(String(60), unique=True)
    timezone: Mapped[str] = mapped_column(String(64), server_default="UTC")
    currency: Mapped[str] = mapped_column(String(3), server_default="XOF")
    # ISO 8601 : 1 = lundi … 7 = dimanche
    working_days: Mapped[list[int]] = mapped_column(
        ARRAY(SmallInteger), server_default="{1,2,3,4,5}"
    )
    holidays: Mapped[list[date]] = mapped_column(ARRAY(Date), server_default="{}", default=list)
    finance_enabled: Mapped[bool] = mapped_column(Boolean, server_default="false")
    finance_terms_accepted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    finance_terms_accepted_by: Mapped[UUID | None] = mapped_column(ForeignKey("user_account.id"))


class Membership(IdMixin, TimestampMixin, Base):
    __tablename__ = "membership"
    __table_args__ = (
        UniqueConstraint("organization_id", "user_id"),
        CheckConstraint("cardinality(roles) > 0", name="has_role"),
        CheckConstraint(
            "absent_from IS NULL OR absent_to IS NULL OR absent_from <= absent_to",
            name="absence_range",
        ),
    )

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    user_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"), index=True)
    # Plusieurs rôles possibles (ex. gérant d'Émetis = admin + decider).
    roles: Mapped[list[Role]] = mapped_column(ARRAY(role_enum))
    status: Mapped[MembershipStatus] = mapped_column(
        Enum(
            MembershipStatus,
            name="membership_status",
            values_callable=lambda e: [m.value for m in e],
        ),
        server_default=MembershipStatus.ACTIVE.value,
    )
    # Incrémenté à chaque changement de droits : invalide immédiatement les JWT émis (ADR 004).
    authz_version: Mapped[int] = mapped_column(Integer, server_default="1")
    absent_from: Mapped[date | None] = mapped_column(Date)
    absent_to: Mapped[date | None] = mapped_column(Date)


class Invitation(IdMixin, Base):
    __tablename__ = "invitation"
    __table_args__ = (
        CheckConstraint("email = lower(email)", name="email_lowercase"),
        CheckConstraint("cardinality(roles) > 0", name="has_role"),
    )

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    email: Mapped[str] = mapped_column(String(320))
    roles: Mapped[list[Role]] = mapped_column(ARRAY(role_enum))
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    invited_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    accepted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
