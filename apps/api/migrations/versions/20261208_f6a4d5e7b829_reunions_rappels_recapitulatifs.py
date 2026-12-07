"""Réunions : planning, rappels et récapitulatifs

Revision ID: f6a4d5e7b829
Revises: e5f3c4d6a718
Create Date: 2026-12-08 10:00:00

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "f6a4d5e7b829"
down_revision: str | Sequence[str] | None = "e5f3c4d6a718"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

APP_ROLE = "soon_app"


def _rls(table: str, delete: bool) -> str:
    """Une organisation ne voit que ses lignes (ADR 005). Seuls les récapitulatifs se suppriment."""
    sql = f"""
ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;
ALTER TABLE {table} FORCE ROW LEVEL SECURITY;
CREATE POLICY {table}_select ON {table} FOR SELECT USING (organization_id = app_org_id());
CREATE POLICY {table}_insert ON {table} FOR INSERT WITH CHECK (organization_id = app_org_id());
CREATE POLICY {table}_update ON {table} FOR UPDATE
  USING (organization_id = app_org_id()) WITH CHECK (organization_id = app_org_id());
GRANT SELECT, INSERT, UPDATE ON {table} TO {APP_ROLE};
"""
    if delete:
        sql += f"""
CREATE POLICY {table}_delete ON {table} FOR DELETE USING (organization_id = app_org_id());
GRANT DELETE ON {table} TO {APP_ROLE};
"""
    return sql


def _timestamps() -> list[sa.Column]:
    return [
        sa.Column(
            "created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
        sa.Column(
            "updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False
        ),
    ]


def upgrade() -> None:
    op.create_table(
        "meeting",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("organization_id", sa.Uuid(), sa.ForeignKey("organization.id"), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("description", sa.Text(), server_default="", nullable=False),
        sa.Column(
            "weekdays", postgresql.ARRAY(sa.SmallInteger()), server_default="{}", nullable=False
        ),
        sa.Column("on_date", sa.Date(), nullable=True),
        sa.Column("start_time", sa.Time(), nullable=False),
        sa.Column("duration_minutes", sa.Integer(), server_default="60", nullable=False),
        sa.Column("location", sa.String(500), server_default="", nullable=False),
        sa.Column("reminders", postgresql.ARRAY(sa.Integer()), server_default="{}", nullable=False),
        sa.Column("active", sa.Boolean(), server_default="true", nullable=False),
        sa.Column("created_by", sa.Uuid(), sa.ForeignKey("user_account.id"), nullable=False),
        *_timestamps(),
    )
    op.create_index("ix_meeting_organization_id", "meeting", ["organization_id"])
    op.create_table(
        "meeting_recap",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("organization_id", sa.Uuid(), sa.ForeignKey("organization.id"), nullable=False),
        sa.Column("meeting_id", sa.Uuid(), sa.ForeignKey("meeting.id"), nullable=True),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("held_on", sa.Date(), nullable=False),
        sa.Column("summary", sa.Text(), nullable=False),
        sa.Column("source", sa.String(80), server_default="", nullable=False),
        sa.Column("recording_url", sa.String(500), server_default="", nullable=False),
        sa.Column("created_by", sa.Uuid(), sa.ForeignKey("user_account.id"), nullable=False),
        *_timestamps(),
    )
    op.create_index("ix_meeting_recap_organization_id", "meeting_recap", ["organization_id"])
    op.create_index("ix_meeting_recap_meeting_id", "meeting_recap", ["meeting_id"])
    op.execute(_rls("meeting", delete=False))
    op.execute(_rls("meeting_recap", delete=True))


def downgrade() -> None:
    op.drop_table("meeting_recap")
    op.drop_table("meeting")
