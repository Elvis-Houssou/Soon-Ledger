from datetime import date
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Header, Path, Query, Response, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.finance import service
from soon_ledger.modules.finance.schemas import (
    EnableIn,
    EventIn,
    EventOut,
    FinanceSettingsIn,
    FinanceSettingsOut,
    MonthOut,
    OpeningIn,
)

router = APIRouter(prefix="/api/v1/orgs/{org_id}/finance", tags=["finance"])

Month = Annotated[str, Path(pattern=r"^\d{4}-(0[1-9]|1[0-2])$", examples=["2026-12"])]


def _month(value: str) -> date:
    return date.fromisoformat(f"{value}-01")


@router.get("/settings")
async def get_settings(ctx: OrgContext, session: DbSession) -> FinanceSettingsOut:
    return await service.get_settings(session, ctx)


@router.put("/settings")
async def change_settings(
    body: FinanceSettingsIn, ctx: OrgContext, session: DbSession
) -> FinanceSettingsOut:
    return await service.change_settings(session, ctx, body)


@router.post("/enable")
async def enable(body: EnableIn, ctx: OrgContext, session: DbSession) -> FinanceSettingsOut:
    return await service.set_enabled(session, ctx, True, body)


@router.post("/disable")
async def disable(ctx: OrgContext, session: DbSession) -> FinanceSettingsOut:
    return await service.set_enabled(session, ctx, False)


@router.get("/events")
async def list_events(
    ctx: OrgContext,
    session: DbSession,
    month: Annotated[str | None, Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")] = None,
    person_id: UUID | None = None,
) -> list[EventOut]:
    return await service.list_events(session, ctx, _month(month) if month else None, person_id)


@router.post("/events", status_code=status.HTTP_201_CREATED)
async def record_event(
    body: EventIn,
    ctx: OrgContext,
    session: DbSession,
    response: Response,
    idempotency_key: Annotated[str | None, Header()] = None,
) -> EventOut:
    event, created = await service.record_event(session, ctx, body, idempotency_key)
    if not created:
        response.status_code = status.HTTP_200_OK
    return event


@router.post("/opening-balances", status_code=status.HTTP_201_CREATED)
async def opening_balances(body: OpeningIn, ctx: OrgContext, session: DbSession) -> list[EventOut]:
    return await service.opening_balances(session, ctx, body)


@router.get("/months/{month}")
async def month_summary(month: Month, ctx: OrgContext, session: DbSession) -> MonthOut:
    return await service.month_summary(session, ctx, _month(month))


@router.post("/months/{month}/close")
async def close_month(month: Month, ctx: OrgContext, session: DbSession) -> MonthOut:
    return await service.close_month(session, ctx, _month(month))
