"""2FA TOTP (comptes) et jours fériés (organisations)

Revision ID: c3d1a2b4e5f6
Revises: ab3b7d303aba
Create Date: 2026-12-07 10:00:00

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "c3d1a2b4e5f6"
down_revision: str | Sequence[str] | None = "ab3b7d303aba"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Secret TOTP chiffré (Fernet) ; « pending » le temps que la personne confirme un premier code.
    op.add_column("user_account", sa.Column("totp_secret", sa.String(255), nullable=True))
    op.add_column("user_account", sa.Column("totp_pending_secret", sa.String(255), nullable=True))
    op.add_column(
        "user_account", sa.Column("totp_enabled_at", sa.DateTime(timezone=True), nullable=True)
    )
    # Dernier pas de 30 s accepté : un code ne sert qu'une fois.
    op.add_column("user_account", sa.Column("totp_last_step", sa.BigInteger(), nullable=True))
    op.add_column(
        "user_account",
        sa.Column(
            "recovery_code_hashes",
            postgresql.ARRAY(sa.String(64)),
            server_default="{}",
            nullable=False,
        ),
    )
    op.add_column(
        "organization",
        sa.Column("holidays", postgresql.ARRAY(sa.Date()), server_default="{}", nullable=False),
    )


def downgrade() -> None:
    op.drop_column("organization", "holidays")
    for column in (
        "recovery_code_hashes",
        "totp_last_step",
        "totp_enabled_at",
        "totp_pending_secret",
        "totp_secret",
    ):
        op.drop_column("user_account", column)
