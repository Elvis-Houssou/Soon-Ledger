from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, Request, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.email import email_lang, send_email, web_link
from soon_ledger.core.errors import NotFound
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.organizations import repository as repo
from soon_ledger.modules.organizations import service
from soon_ledger.modules.organizations.models import Invitation
from soon_ledger.modules.organizations.schemas import (
    InvitationCreate,
    InvitationOut,
    MemberOut,
    MemberUpdate,
    OrganizationOut,
    OrganizationUpdate,
)

router = APIRouter(prefix="/api/v1/orgs/{org_id}", tags=["organizations"])


def _invitation_out(i: Invitation) -> InvitationOut:
    return InvitationOut(
        id=i.id,
        email=i.email,
        roles=[r.value for r in i.roles],
        status=service.status_of(i),
        created_at=i.created_at,
        expires_at=i.expires_at,
    )


@router.get("")
async def get_organization(ctx: OrgContext, session: DbSession) -> OrganizationOut:
    org = await repo.get_organization(session, ctx.organization_id)
    if org is None:
        raise NotFound("ORGANIZATION_NOT_FOUND", "Organisation introuvable.")
    return OrganizationOut.model_validate(org, from_attributes=True)


@router.patch("")
async def update_organization(
    body: OrganizationUpdate, ctx: OrgContext, session: DbSession
) -> OrganizationOut:
    changes = body.model_dump(exclude_unset=True, exclude_none=True)
    if "name" in changes:
        changes["name"] = changes["name"].strip()
    org = await service.update_settings(session, ctx, changes)
    return OrganizationOut.model_validate(org, from_attributes=True)


@router.get("/members")
async def list_members(ctx: OrgContext, session: DbSession) -> list[MemberOut]:
    return [MemberOut(**m) for m in await repo.list_members(session, ctx.organization_id)]


@router.patch("/members/{membership_id}", status_code=status.HTTP_204_NO_CONTENT)
async def update_member(
    membership_id: UUID, body: MemberUpdate, ctx: OrgContext, session: DbSession
) -> None:
    await service.update_member(session, ctx, membership_id, roles=body.roles, status=body.status)


@router.get("/invitations")
async def list_invitations(ctx: OrgContext, session: DbSession) -> list[InvitationOut]:
    ctx.require_any("admin")
    return [_invitation_out(i) for i in await repo.list_invitations(session, ctx.organization_id)]


INVITATION_EMAIL = {
    "fr": (
        "Invitation à rejoindre {org} sur SOON LEDGER",
        "Bonjour,\n\nVous êtes invité(e) à rejoindre {org} sur SOON LEDGER.\n"
        "Acceptez l'invitation (valable 7 jours) :\n{link}\n",
    ),
    "en": (
        "Invitation to join {org} on SOON LEDGER",
        "Hello,\n\nYou've been invited to join {org} on SOON LEDGER.\n"
        "Accept the invitation (valid for 7 days):\n{link}\n",
    ),
}


@router.post("/invitations", status_code=status.HTTP_201_CREATED)
async def create_invitation(
    body: InvitationCreate,
    request: Request,
    ctx: OrgContext,
    session: DbSession,
    background: BackgroundTasks,
) -> InvitationOut:
    created = await service.create_invitation(
        session, ctx, email=str(body.email), roles=list(body.roles)
    )
    org = await repo.get_organization(session, ctx.organization_id)
    # shortcut: langue de la personne qui invite (celle de l'invité est inconnue) ;
    # à revoir si l'on enregistre un jour une langue par utilisateur.
    lang = email_lang(request)
    subject, text = INVITATION_EMAIL[lang]
    name = org.name if org else "SOON LEDGER"
    link = web_link(lang, f"/invitations/{created.token}")
    body_text = text.format(org=name, link=link)
    background.add_task(send_email, created.invitation.email, subject.format(org=name), body_text)
    return _invitation_out(created.invitation)


@router.post("/invitations/{invitation_id}/revoke", status_code=status.HTTP_204_NO_CONTENT)
async def revoke_invitation(invitation_id: UUID, ctx: OrgContext, session: DbSession) -> None:
    await service.revoke_invitation(session, ctx, invitation_id)
