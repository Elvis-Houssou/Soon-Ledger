from uuid import UUID

from fastapi import APIRouter, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.rulebook import service
from soon_ledger.modules.rulebook.schemas import DraftIn, DraftUpdate, RulebookOut

router = APIRouter(prefix="/api/v1/orgs/{org_id}/rulebook", tags=["rulebook"])


@router.get("")
async def get_rulebook(ctx: OrgContext, session: DbSession) -> RulebookOut:
    return await service.overview(session, ctx)


@router.post("/drafts", status_code=status.HTTP_201_CREATED)
async def create_draft(body: DraftIn, ctx: OrgContext, session: DbSession) -> RulebookOut:
    return await service.create_draft(session, ctx, body)


@router.put("/versions/{version_id}")
async def update_draft(
    version_id: UUID, body: DraftUpdate, ctx: OrgContext, session: DbSession
) -> RulebookOut:
    return await service.update_draft(session, ctx, version_id, body)


@router.delete("/versions/{version_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_draft(version_id: UUID, ctx: OrgContext, session: DbSession) -> None:
    await service.delete_draft(session, ctx, version_id)


@router.post("/versions/{version_id}/publish")
async def publish(version_id: UUID, ctx: OrgContext, session: DbSession) -> RulebookOut:
    return await service.publish(session, ctx, version_id)
