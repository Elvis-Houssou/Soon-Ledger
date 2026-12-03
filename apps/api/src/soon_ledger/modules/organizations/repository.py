"""Requêtes du module organizations. Le contexte RLS est toujours posé par l'appelant."""

from typing import Any
from uuid import UUID

from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.modules.organizations.models import (
    Invitation,
    Membership,
    MembershipStatus,
    Organization,
)

# user_account appartient au module identity : on n'en lit que le nom et l'e-mail,
# en SQL, sans importer ses modèles (frontière de module, ADR 001).
_MEMBERS_SQL = text(
    """
    SELECT m.id AS membership_id, m.user_id, u.full_name, u.email,
           m.roles::text[] AS roles, m.status::text AS status, m.absent_from, m.absent_to
    FROM membership m JOIN user_account u ON u.id = m.user_id
    WHERE m.organization_id = :org
    ORDER BY m.status, u.full_name
    """
)

_MEMBERSHIPS_OF_USER_SQL = text(
    """
    SELECT m.id AS membership_id, m.organization_id, o.name AS organization_name,
           o.slug AS organization_slug, m.roles::text[] AS roles, m.authz_version
    FROM membership m JOIN organization o ON o.id = m.organization_id
    WHERE m.user_id = :uid AND m.status = 'active'
    ORDER BY o.name
    """
)


async def get_organization(session: AsyncSession, org_id: UUID) -> Organization | None:
    return await session.get(Organization, org_id)


async def list_members(session: AsyncSession, org_id: UUID) -> list[dict[str, Any]]:
    rows = await session.execute(_MEMBERS_SQL, {"org": org_id})
    return [dict(r._mapping) for r in rows]


async def get_membership(session: AsyncSession, membership_id: UUID) -> Membership | None:
    return await session.get(Membership, membership_id)


async def memberships_of_org(session: AsyncSession, org_id: UUID) -> list[Membership]:
    result = await session.scalars(select(Membership).where(Membership.organization_id == org_id))
    return list(result)


async def memberships_of_user(session: AsyncSession, user_id: UUID) -> list[dict[str, Any]]:
    rows = await session.execute(_MEMBERSHIPS_OF_USER_SQL, {"uid": user_id})
    return [dict(r._mapping) for r in rows]


async def membership_of_user_in_org(
    session: AsyncSession, user_id: UUID, org_id: UUID
) -> Membership | None:
    return await session.scalar(
        select(Membership).where(
            Membership.user_id == user_id, Membership.organization_id == org_id
        )
    )


async def active_member_with_email(session: AsyncSession, org_id: UUID, email: str) -> bool:
    found = await session.scalar(
        text(
            "SELECT 1 FROM membership m JOIN user_account u ON u.id = m.user_id "
            "WHERE m.organization_id = :org AND u.email = :email AND m.status = 'active'"
        ),
        {"org": org_id, "email": email},
    )
    return found is not None


async def list_invitations(session: AsyncSession, org_id: UUID) -> list[Invitation]:
    result = await session.scalars(
        select(Invitation)
        .where(Invitation.organization_id == org_id)
        .order_by(Invitation.created_at.desc())
    )
    return list(result)


async def pending_invitations_for(
    session: AsyncSession, org_id: UUID, email: str
) -> list[Invitation]:
    result = await session.scalars(
        select(Invitation).where(
            Invitation.organization_id == org_id,
            Invitation.email == email,
            Invitation.accepted_at.is_(None),
            Invitation.revoked_at.is_(None),
        )
    )
    return list(result)


async def invitation_by_token_hash(session: AsyncSession, token_hash: str) -> dict[str, Any] | None:
    """Fonction SQL SECURITY DEFINER : lisible sans contexte d'organisation."""
    row = (
        await session.execute(text("SELECT * FROM invitation_by_token(:h)"), {"h": token_hash})
    ).one_or_none()
    return dict(row._mapping) if row else None


async def active_user_ids(session: AsyncSession, org_id: UUID, user_ids: set[UUID]) -> set[UUID]:
    result = await session.scalars(
        select(Membership.user_id).where(
            Membership.organization_id == org_id,
            Membership.user_id.in_(user_ids),
            Membership.status == MembershipStatus.ACTIVE,
        )
    )
    return set(result)
