from uuid import UUID

from fastapi import APIRouter, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.accountability import service
from soon_ledger.modules.accountability.schemas import (
    BreachDetail,
    BreachIn,
    BreachItem,
    DecisionIn,
    JustificationIn,
    Suggestion,
    WithdrawIn,
)

router = APIRouter(prefix="/api/v1/orgs/{org_id}/breaches", tags=["accountability"])


@router.get("")
async def list_breaches(ctx: OrgContext, session: DbSession) -> list[BreachItem]:
    return await service.list_breaches(session, ctx)


@router.get("/suggestions")
async def suggestions(ctx: OrgContext, session: DbSession) -> list[Suggestion]:
    return await service.suggestions(session, ctx)


@router.post("", status_code=status.HTTP_201_CREATED)
async def report(body: BreachIn, ctx: OrgContext, session: DbSession) -> BreachDetail:
    return await service.report(session, ctx, body)


@router.get("/{breach_id}")
async def get_breach(breach_id: UUID, ctx: OrgContext, session: DbSession) -> BreachDetail:
    return await service.get_breach(session, ctx, breach_id)


@router.post("/{breach_id}/justifications")
async def justify(
    breach_id: UUID, body: JustificationIn, ctx: OrgContext, session: DbSession
) -> BreachDetail:
    return await service.justify(session, ctx, breach_id, body)


@router.post("/{breach_id}/decisions")
async def decide(
    breach_id: UUID, body: DecisionIn, ctx: OrgContext, session: DbSession
) -> BreachDetail:
    return await service.decide(session, ctx, breach_id, body)


@router.post("/{breach_id}/withdraw")
async def withdraw(
    breach_id: UUID, body: WithdrawIn, ctx: OrgContext, session: DbSession
) -> BreachDetail:
    return await service.withdraw(session, ctx, breach_id, body)
