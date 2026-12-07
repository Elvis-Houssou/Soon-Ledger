"""Preuves vidéo et audio

Revision ID: e5f3c4d6a718
Revises: d4e2b3c5f607
Create Date: 2026-12-08 09:00:00

"""

from collections.abc import Sequence

from alembic import op

revision: str = "e5f3c4d6a718"
down_revision: str | Sequence[str] | None = "d4e2b3c5f607"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.execute("ALTER TYPE proof_kind ADD VALUE IF NOT EXISTS 'video'")
    op.execute("ALTER TYPE proof_kind ADD VALUE IF NOT EXISTS 'audio'")


def downgrade() -> None:
    # PostgreSQL ne retire pas une valeur d'enum : les preuves vidéo et audio restent lisibles.
    pass
