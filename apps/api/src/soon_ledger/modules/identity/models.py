"""Identités : globales (hors organisation), lues uniquement par le module identity, sans RLS."""

from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    String,
    UniqueConstraint,
)
from sqlalchemy.dialects.postgresql import ARRAY
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin, TimestampMixin


class UserAccount(IdMixin, TimestampMixin, Base):
    __tablename__ = "user_account"
    __table_args__ = (CheckConstraint("email = lower(email)", name="email_lowercase"),)

    email: Mapped[str] = mapped_column(String(320), unique=True)
    full_name: Mapped[str] = mapped_column(String(200))
    # NULL si la personne ne se connecte qu'avec Google.
    password_hash: Mapped[str | None] = mapped_column(String(255))
    email_verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_active: Mapped[bool] = mapped_column(Boolean, server_default="true")
    # 2FA TOTP : secrets chiffrés (Fernet), codes de secours hachés (SHA-256), à usage unique.
    totp_secret: Mapped[str | None] = mapped_column(String(255))
    totp_pending_secret: Mapped[str | None] = mapped_column(String(255))
    totp_enabled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    totp_last_step: Mapped[int | None] = mapped_column(BigInteger)
    recovery_code_hashes: Mapped[list[str]] = mapped_column(
        ARRAY(String(64)), server_default="{}", default=list
    )


class OAuthIdentity(IdMixin, TimestampMixin, Base):
    __tablename__ = "oauth_identity"
    __table_args__ = (UniqueConstraint("provider", "subject"),)

    user_id: Mapped[UUID] = mapped_column(ForeignKey("user_account.id", ondelete="CASCADE"))
    provider: Mapped[str] = mapped_column(String(30))  # "google"
    subject: Mapped[str] = mapped_column(String(255))  # claim « sub » d'OpenID Connect


class RefreshToken(IdMixin, Base):
    """Refresh token rotatif (ADR 004). Seule l'empreinte SHA-256 est stockée."""

    __tablename__ = "refresh_token"

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("user_account.id", ondelete="CASCADE"), index=True
    )
    family_id: Mapped[UUID] = mapped_column(
        index=True
    )  # réutilisation détectée => famille révoquée
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    organization_id: Mapped[UUID | None] = mapped_column()  # organisation active
    remember_me: Mapped[bool] = mapped_column(Boolean)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    revoked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    replaced_by_id: Mapped[UUID | None] = mapped_column()
    user_agent: Mapped[str | None] = mapped_column(String(500))


class PasswordReset(IdMixin, Base):
    """Jeton de réinitialisation à usage unique (15 min). Seule l'empreinte est stockée."""

    __tablename__ = "password_reset"

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("user_account.id", ondelete="CASCADE"), index=True
    )
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    used_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
