from fastapi import APIRouter

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.policy import service
from soon_ledger.modules.policy.schemas import PolicyIn, PolicyOverview

router = APIRouter(prefix="/api/v1/orgs/{org_id}/policy", tags=["policy"])


@router.get("")
async def get_policy(ctx: OrgContext, session: DbSession) -> PolicyOverview:
    return await service.overview(session)


@router.post("")
async def change_policy(body: PolicyIn, ctx: OrgContext, session: DbSession) -> PolicyOverview:
    return await service.change(session, ctx, body)
