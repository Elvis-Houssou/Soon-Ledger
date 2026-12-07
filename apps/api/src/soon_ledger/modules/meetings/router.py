from uuid import UUID

from fastapi import APIRouter, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.meetings import service
from soon_ledger.modules.meetings.schemas import MeetingIn, MeetingsOut, RecapIn

router = APIRouter(prefix="/api/v1/orgs/{org_id}/meetings", tags=["meetings"])


@router.get("")
async def overview(ctx: OrgContext, session: DbSession) -> MeetingsOut:
    return await service.overview(session, ctx)


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_meeting(body: MeetingIn, ctx: OrgContext, session: DbSession) -> MeetingsOut:
    return await service.create_meeting(session, ctx, body)


@router.put("/{meeting_id}")
async def update_meeting(
    meeting_id: UUID, body: MeetingIn, ctx: OrgContext, session: DbSession
) -> MeetingsOut:
    return await service.update_meeting(session, ctx, meeting_id, body)


@router.post("/recaps", status_code=status.HTTP_201_CREATED)
async def create_recap(body: RecapIn, ctx: OrgContext, session: DbSession) -> MeetingsOut:
    return await service.create_recap(session, ctx, body)


@router.put("/recaps/{recap_id}")
async def update_recap(
    recap_id: UUID, body: RecapIn, ctx: OrgContext, session: DbSession
) -> MeetingsOut:
    return await service.update_recap(session, ctx, recap_id, body)


@router.delete("/recaps/{recap_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_recap(recap_id: UUID, ctx: OrgContext, session: DbSession) -> None:
    await service.delete_recap(session, ctx, recap_id)
