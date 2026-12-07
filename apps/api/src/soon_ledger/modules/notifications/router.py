from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, Response, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.notifications import service
from soon_ledger.modules.notifications.schemas import NotificationsOut

router = APIRouter(prefix="/api/v1/orgs/{org_id}/notifications", tags=["notifications"])


@router.get("")
async def list_notifications(
    ctx: OrgContext, session: DbSession, limit: Annotated[int, Query(ge=1, le=100)] = 30
) -> NotificationsOut:
    """Mes notifications, les plus récentes d'abord, et le nombre de non lues."""
    return await service.list_mine(session, ctx, limit)


@router.post("/{notification_id}/read", status_code=status.HTTP_204_NO_CONTENT)
async def mark_read(notification_id: UUID, ctx: OrgContext, session: DbSession) -> Response:
    await service.mark_read(session, ctx, notification_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/read-all", status_code=status.HTTP_204_NO_CONTENT)
async def mark_all_read(ctx: OrgContext, session: DbSession) -> Response:
    await service.mark_all_read(session, ctx)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
