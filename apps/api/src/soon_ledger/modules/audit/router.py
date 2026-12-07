from datetime import date
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.audit import service
from soon_ledger.modules.audit.schemas import AuditIntegrityOut, AuditPageOut

router = APIRouter(prefix="/api/v1/orgs/{org_id}/audit", tags=["audit"])


def _filters(
    start: date | None = None,
    end: date | None = None,
    actor: UUID | None = None,
    category: Annotated[str | None, Query(pattern=r"^[a-z_]{2,30}$")] = None,
) -> service.Filters:
    return service.Filters(start, end, actor, category)


Filters = Annotated[service.Filters, Depends(_filters)]


@router.get("")
async def list_events(
    ctx: OrgContext,
    session: DbSession,
    filters: Filters,
    cursor: Annotated[str | None, Query(max_length=100)] = None,
) -> AuditPageOut:
    """Journal, du plus récent au plus ancien.

    Admin et Décideur voient tout ; les autres rôles, leurs propres actions.
    """
    return await service.page(session, ctx, filters, cursor)


@router.get("/export.csv", response_class=Response)
async def export(ctx: OrgContext, session: DbSession, filters: Filters) -> Response:
    return Response(
        await service.export_csv(session, ctx, filters),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="journal-audit.csv"'},
    )


@router.get("/integrity")
async def integrity(ctx: OrgContext, session: DbSession) -> AuditIntegrityOut:
    return await service.integrity(session, ctx)
