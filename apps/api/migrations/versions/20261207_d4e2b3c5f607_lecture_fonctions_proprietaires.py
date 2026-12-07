"""Lecture des fonctions propriétaires sans BYPASSRLS (Neon)

invitation_by_token et job_organization_ids sont SECURITY DEFINER : elles lisent avec les droits
du propriétaire du schéma. En local, c'est un superutilisateur, qui ignore le RLS ; sur Neon, le
propriétaire n'est pas superutilisateur et FORCE ROW LEVEL SECURITY s'applique aussi à lui, si
bien que ces fonctions ne renverraient rien. Ces règles laissent lire tout rôle autre que celui
de l'API : soon_app reste filtré par organisation, et ne peut pas prendre une autre identité.

Revision ID: d4e2b3c5f607
Revises: c3d1a2b4e5f6
Create Date: 2026-12-07 12:00:00

"""

from collections.abc import Sequence

from alembic import op

revision: str = "d4e2b3c5f607"
down_revision: str | Sequence[str] | None = "c3d1a2b4e5f6"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

APP_ROLE = "soon_app"


def upgrade() -> None:
    for table in ("invitation", "organization"):
        op.execute(
            f"CREATE POLICY {table}_owner_read ON {table} FOR SELECT "
            f"USING (current_user <> '{APP_ROLE}')"
        )


def downgrade() -> None:
    for table in ("invitation", "organization"):
        op.execute(f"DROP POLICY IF EXISTS {table}_owner_read ON {table}")
