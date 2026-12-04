from uuid import UUID

from fastapi import APIRouter

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.proofs import service
from soon_ledger.modules.proofs.schemas import (
    AlternativeIn,
    DecisionIn,
    ProofContentIn,
    ProofsIn,
    ProofsOut,
    ProofSummary,
    ReviewBoard,
    ReviewIn,
    SubmitIn,
)
from soon_ledger.modules.work.public import TaskOut

router = APIRouter(prefix="/api/v1/orgs/{org_id}", tags=["proofs"])
TASK = "/tasks/{task_id}"


@router.get("/proofs/summary")
async def proof_summaries(ctx: OrgContext, session: DbSession) -> list[ProofSummary]:
    return await service.summaries(session, ctx)


@router.get("/reviews")
async def review_board(ctx: OrgContext, session: DbSession) -> ReviewBoard:
    return await service.board(session, ctx)


@router.get(TASK + "/proofs")
async def get_proofs(task_id: UUID, ctx: OrgContext, session: DbSession) -> ProofsOut:
    return await service.get_proofs(session, task_id)


@router.put(TASK + "/proofs")
async def set_proofs(
    task_id: UUID, body: ProofsIn, ctx: OrgContext, session: DbSession
) -> ProofsOut:
    return await service.set_proofs(session, ctx, task_id, body)


@router.post(TASK + "/proofs/{requirement_id}/submissions")
async def add_submission(
    task_id: UUID, requirement_id: UUID, body: ProofContentIn, ctx: OrgContext, session: DbSession
) -> ProofsOut:
    return await service.add_submission(session, ctx, task_id, requirement_id, body)


@router.post(TASK + "/proofs/{requirement_id}/alternatives")
async def propose_alternative(
    task_id: UUID, requirement_id: UUID, body: AlternativeIn, ctx: OrgContext, session: DbSession
) -> ProofsOut:
    return await service.propose_alternative(session, ctx, task_id, requirement_id, body)


@router.post(TASK + "/proofs/{requirement_id}/decision")
async def decide_alternative(
    task_id: UUID, requirement_id: UUID, body: DecisionIn, ctx: OrgContext, session: DbSession
) -> ProofsOut:
    return await service.decide_alternative(session, ctx, task_id, requirement_id, body)


@router.post(TASK + "/submit")
async def submit(task_id: UUID, body: SubmitIn, ctx: OrgContext, session: DbSession) -> TaskOut:
    return await service.submit(session, ctx, task_id, body.message)


@router.post(TASK + "/reviews")
async def review(task_id: UUID, body: ReviewIn, ctx: OrgContext, session: DbSession) -> TaskOut:
    return await service.review(session, ctx, task_id, body)
