"""Identités, organisations, membres, invitations, audit + RLS (ADR 005)

Revision ID: 90554c64fe39
Revises:
Create Date: 2026-12-02 16:25:54.794871

"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

MEMBER_ROLE = postgresql.ENUM(
    "admin", "decider", "manager", "member", name="member_role", create_type=False
)
MEMBERSHIP_STATUS = postgresql.ENUM(
    "active", "deactivated", name="membership_status", create_type=False
)

APP_ROLE = "soon_app"  # rôle de l'API : sans BYPASSRLS, non propriétaire (créé hors migration)

SECURITY_SQL = f"""
-- Contexte de requête posé par l'API (SET LOCAL via set_config(..., true)).
CREATE FUNCTION app_org_id() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.org_id', true), '')::uuid $$;
CREATE FUNCTION app_user_id() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('app.user_id', true), '')::uuid $$;

-- Tables en ajout seul (audit maintenant, journal financier plus tard).
CREATE FUNCTION forbid_mutation() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'table % en ajout seul : % interdit', TG_TABLE_NAME, TG_OP
    USING ERRCODE = 'insufficient_privilege';
END $$;
CREATE TRIGGER audit_event_append_only BEFORE UPDATE OR DELETE ON audit_event
  FOR EACH ROW EXECUTE FUNCTION forbid_mutation();
CREATE TRIGGER audit_event_no_truncate BEFORE TRUNCATE ON audit_event
  FOR EACH STATEMENT EXECUTE FUNCTION forbid_mutation();

-- RLS. Aucune politique DELETE : la suppression est refusée par défaut.
ALTER TABLE organization ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization FORCE ROW LEVEL SECURITY;
CREATE POLICY organization_select ON organization FOR SELECT USING (
  id = app_org_id()
  OR id IN (SELECT organization_id FROM membership
            WHERE user_id = app_user_id() AND status = 'active'));
CREATE POLICY organization_insert ON organization FOR INSERT WITH CHECK (id = app_org_id());
CREATE POLICY organization_update ON organization FOR UPDATE
  USING (id = app_org_id()) WITH CHECK (id = app_org_id());

ALTER TABLE membership ENABLE ROW LEVEL SECURITY;
ALTER TABLE membership FORCE ROW LEVEL SECURITY;
-- Ses propres appartenances restent visibles pour le sélecteur d'organisation.
CREATE POLICY membership_select ON membership FOR SELECT
  USING (organization_id = app_org_id() OR user_id = app_user_id());
CREATE POLICY membership_insert ON membership FOR INSERT
  WITH CHECK (organization_id = app_org_id());
CREATE POLICY membership_update ON membership FOR UPDATE
  USING (organization_id = app_org_id()) WITH CHECK (organization_id = app_org_id());

ALTER TABLE invitation ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitation FORCE ROW LEVEL SECURITY;
CREATE POLICY invitation_select ON invitation FOR SELECT USING (organization_id = app_org_id());
CREATE POLICY invitation_insert ON invitation FOR INSERT
  WITH CHECK (organization_id = app_org_id());
CREATE POLICY invitation_update ON invitation FOR UPDATE
  USING (organization_id = app_org_id()) WITH CHECK (organization_id = app_org_id());

ALTER TABLE audit_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_event FORCE ROW LEVEL SECURITY;
CREATE POLICY audit_event_select ON audit_event FOR SELECT USING (organization_id = app_org_id());
CREATE POLICY audit_event_insert ON audit_event FOR INSERT
  WITH CHECK (organization_id = app_org_id());

-- Acceptation d'invitation : la personne n'a pas encore de contexte d'organisation.
-- Fonction propriétaire (contourne le RLS) qui ne renvoie qu'une invitation précise par son jeton.
CREATE FUNCTION invitation_by_token(p_token_hash text)
RETURNS TABLE (id uuid, organization_id uuid, email text, expires_at timestamptz,
               accepted_at timestamptz, revoked_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id, organization_id, email, expires_at, accepted_at, revoked_at
  FROM invitation WHERE token_hash = p_token_hash
$$;
REVOKE ALL ON FUNCTION invitation_by_token(text) FROM PUBLIC;

-- Droits du rôle applicatif.
GRANT USAGE ON SCHEMA public TO {APP_ROLE};
GRANT SELECT, INSERT, UPDATE ON user_account, organization, membership, invitation TO {APP_ROLE};
GRANT SELECT, INSERT, UPDATE, DELETE ON oauth_identity, refresh_token TO {APP_ROLE};
GRANT SELECT, INSERT ON audit_event TO {APP_ROLE};
GRANT EXECUTE ON FUNCTION invitation_by_token(text), app_org_id(), app_user_id() TO {APP_ROLE};
"""

DROP_SECURITY_SQL = f"""
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM {APP_ROLE};
DROP POLICY IF EXISTS organization_select ON organization;  -- dépend de la table membership
DROP FUNCTION IF EXISTS invitation_by_token(text);
DROP TRIGGER IF EXISTS audit_event_append_only ON audit_event;
DROP TRIGGER IF EXISTS audit_event_no_truncate ON audit_event;
DROP FUNCTION IF EXISTS forbid_mutation();
"""

# Fonctions utilisées par les politiques : supprimées après les tables.
DROP_HELPERS_SQL = "DROP FUNCTION IF EXISTS app_org_id(); DROP FUNCTION IF EXISTS app_user_id();"

# revision identifiers, used by Alembic.
revision: str = "90554c64fe39"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    MEMBER_ROLE.create(op.get_bind())
    MEMBERSHIP_STATUS.create(op.get_bind())
    op.create_table(
        "user_account",
        sa.Column("email", sa.String(length=320), nullable=False),
        sa.Column("full_name", sa.String(length=200), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=True),
        sa.Column("email_verified_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("is_active", sa.Boolean(), server_default="true", nullable=False),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint("email = lower(email)", name=op.f("ck_user_account_email_lowercase")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_user_account")),
        sa.UniqueConstraint("email", name=op.f("uq_user_account_email")),
    )
    op.create_table(
        "oauth_identity",
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("provider", sa.String(length=30), nullable=False),
        sa.Column("subject", sa.String(length=255), nullable=False),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_account.id"],
            name=op.f("fk_oauth_identity_user_id_user_account"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_oauth_identity")),
        sa.UniqueConstraint("provider", "subject", name=op.f("uq_oauth_identity_provider")),
    )
    op.create_table(
        "organization",
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("slug", sa.String(length=60), nullable=False),
        sa.Column("timezone", sa.String(length=64), server_default="UTC", nullable=False),
        sa.Column("currency", sa.String(length=3), server_default="XOF", nullable=False),
        sa.Column(
            "working_days",
            sa.ARRAY(sa.SmallInteger()),
            server_default="{1,2,3,4,5}",
            nullable=False,
        ),
        sa.Column("finance_enabled", sa.Boolean(), server_default="false", nullable=False),
        sa.Column("finance_terms_accepted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("finance_terms_accepted_by", sa.Uuid(), nullable=True),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'", name=op.f("ck_organization_slug_format")
        ),
        sa.ForeignKeyConstraint(
            ["finance_terms_accepted_by"],
            ["user_account.id"],
            name=op.f("fk_organization_finance_terms_accepted_by_user_account"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_organization")),
        sa.UniqueConstraint("slug", name=op.f("uq_organization_slug")),
    )
    op.create_table(
        "refresh_token",
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("family_id", sa.Uuid(), nullable=False),
        sa.Column("token_hash", sa.String(length=64), nullable=False),
        sa.Column("organization_id", sa.Uuid(), nullable=True),
        sa.Column("remember_me", sa.Boolean(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("replaced_by_id", sa.Uuid(), nullable=True),
        sa.Column("user_agent", sa.String(length=500), nullable=True),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["user_account.id"],
            name=op.f("fk_refresh_token_user_id_user_account"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_refresh_token")),
        sa.UniqueConstraint("token_hash", name=op.f("uq_refresh_token_token_hash")),
    )
    op.create_index(
        op.f("ix_refresh_token_family_id"), "refresh_token", ["family_id"], unique=False
    )
    op.create_index(op.f("ix_refresh_token_user_id"), "refresh_token", ["user_id"], unique=False)
    op.create_table(
        "audit_event",
        sa.Column("organization_id", sa.Uuid(), nullable=False),
        sa.Column("actor_user_id", sa.Uuid(), nullable=True),
        sa.Column("action", sa.String(length=80), nullable=False),
        sa.Column("object_type", sa.String(length=50), nullable=False),
        sa.Column("object_id", sa.Uuid(), nullable=False),
        sa.Column("before", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column("after", postgresql.JSONB(astext_type=sa.Text()), nullable=True),
        sa.Column(
            "occurred_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("prev_hash", sa.String(length=64), nullable=True),
        sa.Column("hash", sa.String(length=64), nullable=False),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.ForeignKeyConstraint(
            ["actor_user_id"],
            ["user_account.id"],
            name=op.f("fk_audit_event_actor_user_id_user_account"),
        ),
        sa.ForeignKeyConstraint(
            ["organization_id"],
            ["organization.id"],
            name=op.f("fk_audit_event_organization_id_organization"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_audit_event")),
    )
    op.create_index(
        op.f("ix_audit_event_organization_id"), "audit_event", ["organization_id"], unique=False
    )
    op.create_table(
        "invitation",
        sa.Column("organization_id", sa.Uuid(), nullable=False),
        sa.Column("email", sa.String(length=320), nullable=False),
        sa.Column("roles", sa.ARRAY(MEMBER_ROLE), nullable=False),
        sa.Column("token_hash", sa.String(length=64), nullable=False),
        sa.Column("invited_by", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("accepted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.CheckConstraint("cardinality(roles) > 0", name=op.f("ck_invitation_has_role")),
        sa.CheckConstraint("email = lower(email)", name=op.f("ck_invitation_email_lowercase")),
        sa.ForeignKeyConstraint(
            ["invited_by"], ["user_account.id"], name=op.f("fk_invitation_invited_by_user_account")
        ),
        sa.ForeignKeyConstraint(
            ["organization_id"],
            ["organization.id"],
            name=op.f("fk_invitation_organization_id_organization"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_invitation")),
        sa.UniqueConstraint("token_hash", name=op.f("uq_invitation_token_hash")),
    )
    op.create_index(
        op.f("ix_invitation_organization_id"), "invitation", ["organization_id"], unique=False
    )
    op.create_table(
        "membership",
        sa.Column("organization_id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("roles", sa.ARRAY(MEMBER_ROLE), nullable=False),
        sa.Column("status", MEMBERSHIP_STATUS, server_default="active", nullable=False),
        sa.Column("authz_version", sa.Integer(), server_default="1", nullable=False),
        sa.Column("absent_from", sa.Date(), nullable=True),
        sa.Column("absent_to", sa.Date(), nullable=True),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.CheckConstraint(
            "absent_from IS NULL OR absent_to IS NULL OR absent_from <= absent_to",
            name=op.f("ck_membership_absence_range"),
        ),
        sa.CheckConstraint("cardinality(roles) > 0", name=op.f("ck_membership_has_role")),
        sa.ForeignKeyConstraint(
            ["organization_id"],
            ["organization.id"],
            name=op.f("fk_membership_organization_id_organization"),
        ),
        sa.ForeignKeyConstraint(
            ["user_id"], ["user_account.id"], name=op.f("fk_membership_user_id_user_account")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_membership")),
        sa.UniqueConstraint(
            "organization_id", "user_id", name=op.f("uq_membership_organization_id")
        ),
    )
    op.create_index(
        op.f("ix_membership_organization_id"), "membership", ["organization_id"], unique=False
    )
    op.create_index(op.f("ix_membership_user_id"), "membership", ["user_id"], unique=False)
    op.execute(SECURITY_SQL)


def downgrade() -> None:
    """Downgrade schema."""
    op.execute(DROP_SECURITY_SQL)
    op.drop_index(op.f("ix_membership_user_id"), table_name="membership")
    op.drop_index(op.f("ix_membership_organization_id"), table_name="membership")
    op.drop_table("membership")
    op.drop_index(op.f("ix_invitation_organization_id"), table_name="invitation")
    op.drop_table("invitation")
    op.drop_index(op.f("ix_audit_event_organization_id"), table_name="audit_event")
    op.drop_table("audit_event")
    op.drop_index(op.f("ix_refresh_token_user_id"), table_name="refresh_token")
    op.drop_index(op.f("ix_refresh_token_family_id"), table_name="refresh_token")
    op.drop_table("refresh_token")
    op.drop_table("organization")
    op.drop_table("oauth_identity")
    op.drop_table("user_account")
    MEMBERSHIP_STATUS.drop(op.get_bind())
    MEMBER_ROLE.drop(op.get_bind())
    op.execute(DROP_HELPERS_SQL)
