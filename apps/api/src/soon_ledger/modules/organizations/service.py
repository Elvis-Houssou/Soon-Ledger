"""Cas d'usage des organisations : création, membres, rôles, invitations."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date, datetime
from uuid import UUID

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.core.db import set_request_context, uuid7
from soon_ledger.core.errors import Conflict, DomainError, Forbidden, NotFound
from soon_ledger.core.security import hash_token, new_opaque_token
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.organizations import repository as repo
from soon_ledger.modules.organizations.domain import (
    INVITATION_TTL,
    RESERVED_SLUGS,
    SLUG_RE,
    InvitationStatus,
    MemberState,
    invitation_status,
    keeps_an_admin,
    normalize_roles,
)
from soon_ledger.modules.organizations.models import (
    Invitation,
    Membership,
    MembershipStatus,
    Organization,
    Role,
)


@dataclass(frozen=True)
class MembershipView:
    membership_id: UUID
    organization_id: UUID
    organization_name: str
    organization_slug: str
    roles: tuple[str, ...]
    authz_version: int


@dataclass(frozen=True)
class CreatedInvitation:
    invitation: Invitation
    token: str  # en clair une seule fois, pour l'e-mail


def _roles(values: Sequence[str]) -> list[Role]:
    try:
        return [Role(r) for r in normalize_roles(list(values))]
    except ValueError as exc:
        raise DomainError("INVALID_ROLES", str(exc)) from exc


async def create_organization(
    session: AsyncSession, *, name: str, slug: str, timezone: str, admin_user_id: UUID
) -> MembershipView:
    if not SLUG_RE.match(slug):
        raise DomainError("INVALID_SLUG", "Identifiant : lettres minuscules, chiffres et tirets.")
    if slug in RESERVED_SLUGS:
        raise Conflict("SLUG_TAKEN", "Cet identifiant d'organisation est déjà pris.")
    org_id = uuid7()
    await set_request_context(session, org_id, admin_user_id)
    org = Organization(id=org_id, name=name.strip(), slug=slug, timezone=timezone)
    membership = Membership(organization_id=org_id, user_id=admin_user_id, roles=[Role.ADMIN])
    try:
        async with session.begin_nested():
            session.add(org)
            await session.flush()
    except IntegrityError as exc:
        raise Conflict("SLUG_TAKEN", "Cet identifiant d'organisation est déjà pris.") from exc
    session.add(membership)
    await session.flush()
    await audit.record(
        session,
        organization_id=org_id,
        actor_user_id=admin_user_id,
        action="organization.created",
        object_type="organization",
        object_id=org_id,
        after={"name": org.name, "slug": slug, "admin": str(admin_user_id)},
    )
    return MembershipView(membership.id, org_id, org.name, slug, ("admin",), 1)


async def active_memberships(session: AsyncSession, user_id: UUID) -> list[MembershipView]:
    await set_request_context(session, None, user_id)
    return [
        MembershipView(
            r["membership_id"],
            r["organization_id"],
            r["organization_name"],
            r["organization_slug"],
            tuple(r["roles"]),
            r["authz_version"],
        )
        for r in await repo.memberships_of_user(session, user_id)
    ]


# --- Membres -----------------------------------------------------------------


async def update_member(
    session: AsyncSession,
    ctx: RequestContext,
    membership_id: UUID,
    *,
    roles: Sequence[str] | None,
    status: str | None,
) -> Membership:
    ctx.require_any("admin")
    target = await repo.get_membership(session, membership_id)
    if target is None or target.organization_id != ctx.organization_id:
        raise NotFound("MEMBER_NOT_FOUND", "Membre introuvable.")
    new_roles = _roles(roles) if roles is not None else list(target.roles)
    new_status = MembershipStatus(status) if status is not None else target.status
    members = [
        MemberState(m.id, frozenset(r.value for r in m.roles), m.status == MembershipStatus.ACTIVE)
        for m in await repo.memberships_of_org(session, ctx.organization_id)
    ]
    changed = MemberState(
        target.id, frozenset(r.value for r in new_roles), new_status == MembershipStatus.ACTIVE
    )
    if not keeps_an_admin(members, changed):
        raise Conflict("LAST_ADMIN", "L'organisation doit garder au moins un Admin actif.")
    before = {"roles": [r.value for r in target.roles], "status": target.status.value}
    target.roles = new_roles
    target.status = new_status
    # Invalide immédiatement les JWT en circulation pour ce membre (ADR 004).
    target.authz_version += 1
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="membership.updated",
        object_type="membership",
        object_id=target.id,
        before=before,
        after={"roles": [r.value for r in new_roles], "status": new_status.value},
    )
    return target


# --- Invitations ---------------------------------------------------------------


async def create_invitation(
    session: AsyncSession, ctx: RequestContext, *, email: str, roles: Sequence[str]
) -> CreatedInvitation:
    ctx.require_any("admin")
    email = email.strip().lower()
    if await repo.active_member_with_email(session, ctx.organization_id, email):
        raise Conflict("ALREADY_MEMBER", "Cette personne est déjà membre de l'organisation.")
    now = clock.now()
    for old in await repo.pending_invitations_for(session, ctx.organization_id, email):
        old.revoked_at = now  # une seule invitation valable par adresse
    token = new_opaque_token()
    invitation = Invitation(
        organization_id=ctx.organization_id,
        email=email,
        roles=_roles(roles),
        token_hash=hash_token(token),
        invited_by=ctx.user_id,
        created_at=now,
        expires_at=now + INVITATION_TTL,
    )
    session.add(invitation)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="invitation.created",
        object_type="invitation",
        object_id=invitation.id,
        after={"email": email, "roles": [r.value for r in invitation.roles]},
    )
    return CreatedInvitation(invitation, token)


async def revoke_invitation(
    session: AsyncSession, ctx: RequestContext, invitation_id: UUID
) -> None:
    ctx.require_any("admin")
    invitation = await session.get(Invitation, invitation_id)
    if invitation is None or invitation.organization_id != ctx.organization_id:
        raise NotFound("INVITATION_NOT_FOUND", "Invitation introuvable.")
    if status_of(invitation) != InvitationStatus.PENDING:
        raise Conflict("INVITATION_NOT_PENDING", "Cette invitation n'est plus en attente.")
    invitation.revoked_at = clock.now()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="invitation.revoked",
        object_type="invitation",
        object_id=invitation.id,
    )


def status_of(invitation: Invitation) -> InvitationStatus:
    return invitation_status(
        expires_at=invitation.expires_at,
        accepted_at=invitation.accepted_at,
        revoked_at=invitation.revoked_at,
        now=clock.now(),
    )


@dataclass(frozen=True)
class InvitationPreview:
    organization_id: UUID
    organization_name: str
    organization_slug: str
    email: str
    status: InvitationStatus


async def preview_invitation(session: AsyncSession, token: str) -> InvitationPreview:
    found = await repo.invitation_by_token_hash(session, hash_token(token))
    if found is None:
        raise NotFound("INVITATION_NOT_FOUND", "Invitation introuvable.")
    await set_request_context(session, found["organization_id"], None)
    org = await repo.get_organization(session, found["organization_id"])
    if org is None:  # incohérence impossible (clé étrangère)
        raise RuntimeError("org introuvable")
    status = invitation_status(
        expires_at=found["expires_at"],
        accepted_at=found["accepted_at"],
        revoked_at=found["revoked_at"],
        now=clock.now(),
    )
    return InvitationPreview(org.id, org.name, org.slug, found["email"], status)


async def accept_invitation(
    session: AsyncSession, *, token: str, user_id: UUID, user_email: str
) -> MembershipView:
    preview = await preview_invitation(session, token)
    if preview.status != InvitationStatus.PENDING:
        raise Conflict("INVITATION_NOT_PENDING", "Cette invitation n'est plus valable.")
    if preview.email != user_email.lower():
        raise Forbidden(
            "INVITATION_EMAIL_MISMATCH",
            "Cette invitation a été envoyée à une autre adresse e-mail.",
        )
    org_id = preview.organization_id
    await set_request_context(session, org_id, user_id)
    found = await repo.invitation_by_token_hash(session, hash_token(token))
    if found is None:  # incohérence impossible (clé étrangère)
        raise RuntimeError("found introuvable")
    invitation = await session.get(Invitation, found["id"])
    if invitation is None:  # incohérence impossible (clé étrangère)
        raise RuntimeError("invitation introuvable")
    membership = await repo.membership_of_user_in_org(session, user_id, org_id)
    if membership is None:
        membership = Membership(organization_id=org_id, user_id=user_id, roles=invitation.roles)
        session.add(membership)
    else:  # ancien membre désactivé, réintégré avec les rôles de l'invitation
        membership.roles = invitation.roles
        membership.status = MembershipStatus.ACTIVE
        membership.authz_version += 1
    invitation.accepted_at = clock.now()
    await session.flush()
    await audit.record(
        session,
        organization_id=org_id,
        actor_user_id=user_id,
        action="invitation.accepted",
        object_type="membership",
        object_id=membership.id,
        after={"roles": [r.value for r in membership.roles]},
    )
    await session.refresh(membership)
    return MembershipView(
        membership.id,
        org_id,
        preview.organization_name,
        preview.organization_slug,
        tuple(r.value for r in membership.roles),
        membership.authz_version,
    )


# --- Pour les autres modules (via public.py) ----------------------------------------


async def inactive_among(session: AsyncSession, org_id: UUID, user_ids: set[UUID]) -> set[UUID]:
    """Parmi ces personnes, celles qui ne sont pas membres actifs de l'organisation."""
    active = await repo.active_user_ids(session, org_id, user_ids)
    return user_ids - active


@dataclass(frozen=True)
class OrganizationBrief:
    name: str
    slug: str
    timezone: str


async def organization_brief(session: AsyncSession, org_id: UUID) -> OrganizationBrief:
    org = await repo.get_organization(session, org_id)
    if org is None:
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    return OrganizationBrief(org.name, org.slug, org.timezone)


@dataclass(frozen=True)
class Contact:
    user_id: UUID
    email: str
    full_name: str


async def active_contacts(session: AsyncSession, org_id: UUID) -> dict[UUID, Contact]:
    """Nom et e-mail des membres actifs (destinataires des notifications)."""
    return {
        r["user_id"]: Contact(r["user_id"], r["email"], r["full_name"])
        for r in await repo.list_members(session, org_id)
        if r["status"] == MembershipStatus.ACTIVE.value
    }


async def organization_timezone(session: AsyncSession, org_id: UUID) -> str:
    org = await repo.get_organization(session, org_id)
    return org.timezone if org else "UTC"


@dataclass(frozen=True)
class OrganizationRules:
    """Ce dont la responsabilisation a besoin : calendrier et module financier."""

    timezone: str
    working_days: tuple[int, ...]
    finance_enabled: bool
    finance_terms_accepted_at: datetime | None = None
    holidays: frozenset[date] = frozenset()


async def organization_rules(session: AsyncSession, org_id: UUID) -> OrganizationRules:
    org = await repo.get_organization(session, org_id)
    if org is None:
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    return OrganizationRules(
        org.timezone,
        tuple(org.working_days),
        org.finance_enabled,
        org.finance_terms_accepted_at,
        frozenset(org.holidays),
    )


@dataclass(frozen=True)
class MemberProfile:
    roles: frozenset[str]
    active: bool
    absent_from: date | None
    absent_to: date | None


async def member_profile(
    session: AsyncSession, org_id: UUID, user_id: UUID
) -> MemberProfile | None:
    m = await repo.membership_of_user_in_org(session, user_id, org_id)
    if m is None:
        return None
    return MemberProfile(
        frozenset(r.value for r in m.roles),
        m.status == MembershipStatus.ACTIVE,
        m.absent_from,
        m.absent_to,
    )


@dataclass(frozen=True)
class ActiveMember:
    user_id: UUID
    roles: frozenset[str]


async def active_members(session: AsyncSession, org_id: UUID) -> list[ActiveMember]:
    return [
        ActiveMember(m.user_id, frozenset(r.value for r in m.roles))
        for m in await repo.memberships_of_org(session, org_id)
        if m.status == MembershipStatus.ACTIVE
    ]


async def set_finance_enabled(session: AsyncSession, ctx: RequestContext, enabled: bool) -> None:
    """Action sensible (rôle Admin relu en base) ; l'activation horodate l'acceptation des CGU."""
    me = await repo.membership_of_user_in_org(session, ctx.user_id, ctx.organization_id)
    if me is None or Role.ADMIN not in me.roles:
        raise Forbidden("ROLE_REQUIRED", "Seul un Admin peut activer le module financier.")
    org = await repo.get_organization(session, ctx.organization_id)
    if org is None:
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    before = org.finance_enabled
    org.finance_enabled = enabled
    if enabled:
        org.finance_terms_accepted_at = clock.now()
        org.finance_terms_accepted_by = ctx.user_id
    await session.flush()
    await audit.record(
        session,
        organization_id=org.id,
        actor_user_id=ctx.user_id,
        action="finance.enabled" if enabled else "finance.disabled",
        object_type="organization",
        object_id=org.id,
        before={"finance_enabled": before},
        after={"finance_enabled": enabled},
    )


def _plain(value: object) -> object:
    return (
        [v.isoformat() if isinstance(v, date) else v for v in value]
        if isinstance(value, list)
        else value
    )


async def update_settings(
    session: AsyncSession, ctx: RequestContext, changes: dict[str, object]
) -> Organization:
    """Paramètres généraux (Admin) : nom, fuseau, devise, jours ouvrés, jours fériés."""
    ctx.require_any(Role.ADMIN.value)
    org = await repo.get_organization(session, ctx.organization_id)
    if org is None:
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    before, after = {}, {}
    for field, value in changes.items():
        old = getattr(org, field)
        if old != value:
            # Dates en texte ISO : le JSONB de l'audit et son empreinte restent identiques.
            before[field], after[field] = _plain(old), _plain(value)
            setattr(org, field, value)
    if after:
        await session.flush()
        await audit.record(
            session,
            organization_id=org.id,
            actor_user_id=ctx.user_id,
            action="organization.updated",
            object_type="organization",
            object_id=org.id,
            before=before,
            after=after,
        )
    return org


async def member_names(session: AsyncSession, org_id: UUID) -> dict[UUID, str]:
    """Nom de chaque membre, actif ou non (auteurs du journal d'audit)."""
    return {r["user_id"]: r["full_name"] for r in await repo.list_members(session, org_id)}
