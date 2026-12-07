"""Cas d'usage des preuves : définition, dépôt, alternatives, soumission et revue."""

from datetime import timedelta
from typing import Any
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.core.errors import Conflict, DomainError, Forbidden, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.files import public as files
from soon_ledger.modules.proofs import domain
from soon_ledger.modules.proofs.domain import (
    ProofKind,
    RequirementStatus,
    ReviewOutcome,
    content_problem,
)
from soon_ledger.modules.proofs.models import (
    ProofGroup,
    ProofRequirement,
    ProofSubmission,
    Review,
    TaskSubmission,
)
from soon_ledger.modules.proofs.schemas import (
    AlternativeIn,
    DecisionIn,
    FileRef,
    GroupOut,
    PendingAlternative,
    ProofContentIn,
    ProofsIn,
    ProofsOut,
    ProofSubmissionOut,
    ProofSummary,
    QueueItem,
    RequirementIn,
    RequirementOut,
    ReviewBoard,
    ReviewedItem,
    ReviewIn,
    ReviewOut,
    TaskSubmissionOut,
    WeekStats,
)
from soon_ledger.modules.work import public as work
from soon_ledger.modules.work.public import TaskStatus

# L'assigné dépose ses preuves tant que la tâche est entre ses mains.
OPEN_FOR_PROOFS = (TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.CHANGES_REQUESTED)


# --- Lecture -----------------------------------------------------------------------


async def _rows[T](session: AsyncSession, model: type[T], task_id: UUID, *order: Any) -> list[T]:
    result = await session.scalars(
        select(model).where(model.task_id == task_id).order_by(*order)  # type: ignore[attr-defined]
    )
    return list(result)


async def _state(
    session: AsyncSession, task_id: UUID
) -> tuple[list[ProofGroup], list[ProofRequirement], list[ProofSubmission]]:
    groups = await _rows(session, ProofGroup, task_id, ProofGroup.position)
    reqs = await _rows(
        session, ProofRequirement, task_id, ProofRequirement.position, ProofRequirement.created_at
    )
    subs = await _rows(session, ProofSubmission, task_id, ProofSubmission.created_at.desc())
    return groups, reqs, subs


def _pure(
    groups: list[ProofGroup], reqs: list[ProofRequirement]
) -> tuple[list[domain.Group], list[domain.Requirement]]:
    return (
        [domain.Group(g.id, g.logic, g.optional) for g in groups],
        [domain.Requirement(r.id, r.group_id, r.status, r.replaces_id) for r in reqs],
    )


async def get_proofs(session: AsyncSession, task_id: UUID) -> ProofsOut:
    await work.task_view(session, task_id)
    groups, reqs, subs = await _state(session, task_id)
    pure_groups, pure_reqs = _pure(groups, reqs)
    submitted = {s.requirement_id for s in subs}
    done = domain.satisfied(pure_reqs, submitted)
    stored = await files.files_by_ids(session, {s.file_id for s in subs if s.file_id})

    def sub_out(s: ProofSubmission) -> ProofSubmissionOut:
        f = stored.get(s.file_id) if s.file_id else None
        return ProofSubmissionOut(
            id=s.id,
            submitted_by=s.submitted_by,
            url=s.url,
            text=s.text,
            file=FileRef.model_validate(f, from_attributes=True) if f else None,
            checked=s.checked,
            created_at=s.created_at,
        )

    def req_out(r: ProofRequirement) -> RequirementOut:
        return RequirementOut.model_validate(
            {
                **{c: getattr(r, c) for c in RequirementOut.model_fields if hasattr(r, c)},
                "submissions": [sub_out(s) for s in subs if s.requirement_id == r.id],
                "fulfilled": r.id in done or (r.replaces_id in done and r.id in submitted),
            }
        )

    task_subs = await _rows(session, TaskSubmission, task_id, TaskSubmission.version.desc())
    reviews = await _rows(session, Review, task_id, Review.created_at.desc())
    return ProofsOut(
        groups=[
            GroupOut(
                id=g.id,
                logic=g.logic,
                optional=g.optional,
                done=domain.group_done(pg, pure_reqs, done),
                requirements=[req_out(r) for r in reqs if r.group_id == g.id],
            )
            for g, pg in zip(groups, pure_groups, strict=True)
        ],
        complete=not domain.missing_groups(pure_groups, pure_reqs, submitted),
        submissions=[TaskSubmissionOut.model_validate(s, from_attributes=True) for s in task_subs],
        reviews=[ReviewOut.model_validate(r, from_attributes=True) for r in reviews],
    )


# --- Définition des preuves attendues ---------------------------------------------


def _clean(body: RequirementIn) -> tuple[str, list[str]]:
    items = [i.strip() for i in body.items if i.strip()]
    if body.kind is ProofKind.CHECKLIST and not items:
        raise DomainError("CHECKLIST_EMPTY", "Une checklist contient au moins un élément.")
    return body.label.strip(), items if body.kind is ProofKind.CHECKLIST else []


async def set_proofs(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, body: ProofsIn
) -> ProofsOut:
    """Remplace les preuves attendues tant qu'aucune preuve n'a été déposée."""
    task = await work.task_view(session, task_id, lock=True)
    if not work.can_edit(ctx.user_id, ctx.roles, task.people):
        raise Forbidden("CANNOT_EDIT_TASK", "Vous ne pouvez pas modifier cette tâche.")
    if task.status not in OPEN_FOR_PROOFS:
        raise Conflict("PROOFS_LOCKED", "Les preuves attendues ne se modifient plus à ce stade.")
    groups, reqs, subs = await _state(session, task_id)
    if subs:
        raise Conflict("PROOFS_LOCKED", "Des preuves ont déjà été déposées sur cette tâche.")
    before = [len([r for r in reqs if r.group_id == g.id]) for g in groups]
    for g in groups:  # les exigences suivent par ON DELETE CASCADE
        await session.delete(g)
    await session.flush()
    for gi, g_in in enumerate(body.groups):
        group = ProofGroup(
            organization_id=ctx.organization_id,
            task_id=task_id,
            logic=g_in.logic,
            optional=g_in.optional,
            position=gi,
        )
        session.add(group)
        await session.flush()
        for ri, r_in in enumerate(g_in.requirements):
            label, items = _clean(r_in)
            session.add(
                ProofRequirement(
                    organization_id=ctx.organization_id,
                    task_id=task_id,
                    group_id=group.id,
                    kind=r_in.kind,
                    label=label,
                    instructions=r_in.instructions.strip(),
                    items=items,
                    position=ri,
                )
            )
    await session.flush()
    after = [len(g.requirements) for g in body.groups]
    if before != after or groups or body.groups:
        await work.record_event(
            session, ctx, task_id, "proofs_changed", groups=len(after), requirements=sum(after)
        )
    return await get_proofs(session, task_id)


# --- Dépôt d'une preuve ------------------------------------------------------------


async def _requirement(session: AsyncSession, task_id: UUID, req_id: UUID) -> ProofRequirement:
    req = await session.get(ProofRequirement, req_id)
    if req is None or req.task_id != task_id:
        raise NotFound("REQUIREMENT_NOT_FOUND", "Preuve attendue introuvable.")
    return req


async def _assignee_task(
    session: AsyncSession, ctx: RequestContext, task_id: UUID
) -> work.TaskView:
    task = await work.task_view(session, task_id, lock=True)
    if ctx.user_id != task.people.assignee_id:
        raise Forbidden("NOT_ASSIGNEE", "Seule la personne assignée dépose les preuves.")
    if task.status not in OPEN_FOR_PROOFS:
        raise Conflict("PROOFS_CLOSED", "Les preuves ne peuvent pas être déposées maintenant.")
    return task


async def add_submission(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, req_id: UUID, body: ProofContentIn
) -> ProofsOut:
    await _assignee_task(session, ctx, task_id)
    req = await _requirement(session, task_id, req_id)
    if req.status not in (RequirementStatus.REQUIRED, RequirementStatus.ACCEPTED):
        raise Conflict("REQUIREMENT_NOT_OPEN", "Cette preuve n'est pas attendue.")
    problem = content_problem(
        req.kind,
        req.items,
        url=body.url,
        text=body.text,
        file_id=body.file_id,
        checked=body.checked,
    )
    if problem:
        raise DomainError("PROOF_INVALID", problem)
    is_file = req.kind in domain.FILE_KINDS
    if is_file and body.file_id:
        stored = await files.confirmed_file(session, body.file_id)
        if problem := domain.media_problem(req.kind, stored.content_type):
            raise DomainError("PROOF_INVALID", problem)
    session.add(
        ProofSubmission(
            organization_id=ctx.organization_id,
            task_id=task_id,
            requirement_id=req.id,
            submitted_by=ctx.user_id,
            url=body.url.strip() if req.kind is ProofKind.LINK and body.url else None,
            text=body.text.strip() if req.kind is ProofKind.TEXT and body.text else None,
            file_id=body.file_id if is_file else None,
            checked=body.checked if req.kind is ProofKind.CHECKLIST else [],
        )
    )
    await session.flush()
    await work.record_event(session, ctx, task_id, "proof_added", requirement=req.label)
    return await get_proofs(session, task_id)


# --- Alternatives ------------------------------------------------------------------


async def propose_alternative(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, req_id: UUID, body: AlternativeIn
) -> ProofsOut:
    await _assignee_task(session, ctx, task_id)
    original = await _requirement(session, task_id, req_id)
    if original.status is not RequirementStatus.REQUIRED:
        raise Conflict("REQUIREMENT_NOT_OPEN", "Cette preuve n'accepte pas d'alternative.")
    pending = await session.scalar(
        select(func.count()).where(
            ProofRequirement.replaces_id == original.id,
            ProofRequirement.status.in_([RequirementStatus.PROPOSED, RequirementStatus.ACCEPTED]),
        )
    )
    if pending:
        raise Conflict("ALTERNATIVE_EXISTS", "Une alternative existe déjà pour cette preuve.")
    label, items = _clean(body)
    session.add(
        ProofRequirement(
            organization_id=ctx.organization_id,
            task_id=task_id,
            group_id=original.group_id,
            kind=body.kind,
            label=label,
            instructions=body.instructions.strip(),
            items=items,
            status=RequirementStatus.PROPOSED,
            position=original.position,
            replaces_id=original.id,
            proposed_by=ctx.user_id,
            justification=body.justification.strip(),
        )
    )
    await session.flush()
    await work.record_event(
        session,
        ctx,
        task_id,
        "alternative_proposed",
        requirement=original.label,
        alternative=label,
        justification=body.justification.strip(),
    )
    return await get_proofs(session, task_id)


async def decide_alternative(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, alt_id: UUID, body: DecisionIn
) -> ProofsOut:
    task = await work.task_view(session, task_id, lock=True)
    if ctx.user_id == task.people.assignee_id or not work.can_edit(
        ctx.user_id, ctx.roles, task.people
    ):
        raise Forbidden("CANNOT_DECIDE", "Vous ne pouvez pas décider de cette alternative.")
    alt = await _requirement(session, task_id, alt_id)
    if alt.status is not RequirementStatus.PROPOSED:
        raise Conflict("ALREADY_DECIDED", "Cette alternative a déjà été traitée.")
    reason = (body.reason or "").strip() or None
    if not body.accept and not reason:
        raise DomainError("REASON_REQUIRED", "Le motif du refus est obligatoire.")
    alt.status = RequirementStatus.ACCEPTED if body.accept else RequirementStatus.REFUSED
    alt.decided_by, alt.decided_at, alt.refusal_reason = ctx.user_id, clock.now(), reason
    await session.flush()
    await work.record_event(
        session,
        ctx,
        task_id,
        "alternative_accepted" if body.accept else "alternative_refused",
        alternative=alt.label,
        reason=reason,
    )
    return await get_proofs(session, task_id)


# --- Soumission pour validation et revue ------------------------------------------


async def _version(session: AsyncSession, task_id: UUID) -> int:
    latest = await session.scalar(
        select(func.max(TaskSubmission.version)).where(TaskSubmission.task_id == task_id)
    )
    return latest or 0


async def submit(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, message: str
) -> work.TaskOut:
    task = await work.task_view(session, task_id, lock=True)
    if task.status is TaskStatus.IN_PROGRESS and ctx.user_id == task.people.assignee_id:
        groups, reqs, subs = await _state(session, task_id)
        if domain.missing_groups(*_pure(groups, reqs), {s.requirement_id for s in subs}):
            raise DomainError(
                "PROOFS_INCOMPLETE", "Toutes les preuves exigées doivent être déposées."
            )
    # Les droits et la transition sont vérifiés par le module work.
    out = await work.change_status(session, ctx, task_id, TaskStatus.SUBMITTED, None)
    session.add(
        TaskSubmission(
            organization_id=ctx.organization_id,
            task_id=task_id,
            version=await _version(session, task_id) + 1,
            message=message.strip(),
            submitted_by=ctx.user_id,
        )
    )
    await session.flush()
    return out


async def review(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, body: ReviewIn
) -> work.TaskOut:
    task = await work.task_view(session, task_id, lock=True)
    reason = (body.reason or "").strip() or None
    if body.outcome is ReviewOutcome.QUESTION:
        if task.status is not TaskStatus.SUBMITTED:
            raise Conflict("NOT_SUBMITTED", "Cette tâche n'attend pas de revue.")
        if not work.can_review(ctx.user_id, ctx.roles, task.people):
            raise Forbidden("TRANSITION_REFUSED", "Vous ne pouvez pas valider cette tâche.")
        if not reason:
            raise DomainError("REASON_REQUIRED", "Écrivez votre question.")
        await work.record_event(session, ctx, task_id, "review_question", reason=reason)
        out = await work.get_task(session, ctx, task_id)
    else:
        out = await work.change_status(session, ctx, task_id, TaskStatus(body.outcome), reason)
    session.add(
        Review(
            organization_id=ctx.organization_id,
            task_id=task_id,
            version=await _version(session, task_id),
            reviewer_id=ctx.user_id,
            outcome=body.outcome,
            reason=reason,
        )
    )
    await session.flush()
    return out


# --- Vues d'ensemble : résumé par tâche, file des revues ------------------------------


async def _org_rows[T](session: AsyncSession, model: type[T], task_ids: list[UUID]) -> list[T]:
    if not task_ids:
        return []
    result = await session.scalars(select(model).where(model.task_id.in_(task_ids)))  # type: ignore[attr-defined]
    return list(result)


async def _progress(session: AsyncSession, task_ids: list[UUID]) -> dict[UUID, tuple[int, int]]:
    groups = await _org_rows(session, ProofGroup, task_ids)
    reqs = await _org_rows(session, ProofRequirement, task_ids)
    subs = await _org_rows(session, ProofSubmission, task_ids)
    out = {}
    for tid in task_ids:
        g = [x for x in groups if x.task_id == tid]
        r = [x for x in reqs if x.task_id == tid]
        submitted = {s.requirement_id for s in subs if s.task_id == tid}
        out[tid] = domain.progress(*_pure(g, r), submitted)
    return out


async def summaries(session: AsyncSession, ctx: RequestContext) -> list[ProofSummary]:
    tasks = await work.list_tasks(session, ctx)
    progress = await _progress(session, [t.id for t in tasks])
    return [ProofSummary(task_id=tid, done=d, total=n) for tid, (d, n) in progress.items() if n]


async def board(session: AsyncSession, ctx: RequestContext) -> ReviewBoard:
    tasks = await work.list_tasks(session, ctx)

    def people(t: work.TaskOut) -> work.TaskPeople:
        return work.TaskPeople(t.assignee_id, t.assigned_by, t.created_by, t.reviewer_id)

    reviewable = [
        t
        for t in tasks
        if t.status is TaskStatus.SUBMITTED and work.can_review(ctx.user_id, ctx.roles, people(t))
    ]
    ids = [t.id for t in reviewable]
    progress = await _progress(session, ids)
    latest: dict[UUID, TaskSubmission] = {}
    for s in sorted(await _org_rows(session, TaskSubmission, ids), key=lambda s: s.version):
        latest[s.task_id] = s
    to_review = [
        QueueItem(
            task_id=t.id,
            version=latest[t.id].version if t.id in latest else 1,
            message=latest[t.id].message if t.id in latest else "",
            submitted_at=latest[t.id].created_at if t.id in latest else t.updated_at,
            done=progress[t.id][0],
            total=progress[t.id][1],
        )
        for t in reviewable
    ]
    to_review.sort(key=lambda q: q.submitted_at)

    deciders = {
        t.id
        for t in tasks
        if ctx.user_id != t.assignee_id and work.can_edit(ctx.user_id, ctx.roles, people(t))
    }
    reqs = await _org_rows(session, ProofRequirement, list(deciders))
    labels = {r.id: r.label for r in reqs}
    alternatives = [
        PendingAlternative(
            task_id=r.task_id,
            requirement_id=r.id,
            original_label=labels.get(r.replaces_id, "") if r.replaces_id else "",
            label=r.label,
            kind=r.kind,
            justification=r.justification or "",
            proposed_by=r.proposed_by,
            created_at=r.created_at,
        )
        for r in sorted(reqs, key=lambda r: r.created_at)
        if r.status is RequirementStatus.PROPOSED and r.proposed_by is not None
    ]

    since = clock.now() - timedelta(days=30)
    mine = list(
        await session.scalars(
            select(Review)
            .where(Review.reviewer_id == ctx.user_id, Review.created_at >= since)
            .order_by(Review.created_at.desc())
        )
    )
    week_start = clock.now() - timedelta(days=7)
    week = [r for r in mine if r.created_at >= week_start]
    rounds = {
        (s.task_id, s.version): s.created_at
        for s in await _org_rows(session, TaskSubmission, list({r.task_id for r in week}))
    }
    delays = [
        (r.created_at - rounds[(r.task_id, r.version)]).total_seconds() / 3600
        for r in week
        if r.outcome is not ReviewOutcome.QUESTION and (r.task_id, r.version) in rounds
    ]
    return ReviewBoard(
        to_review=to_review,
        alternatives=alternatives,
        reviewed=[
            ReviewedItem.model_validate(
                {
                    **ReviewOut.model_validate(r, from_attributes=True).model_dump(),
                    "task_id": r.task_id,
                }
            )
            for r in mine
            if r.outcome is not ReviewOutcome.QUESTION
        ],
        week=WeekStats(
            validated=sum(r.outcome is ReviewOutcome.VALIDATED for r in week),
            changes_requested=sum(r.outcome is ReviewOutcome.CHANGES_REQUESTED for r in week),
            average_hours=round(sum(delays) / len(delays), 1) if delays else None,
        ),
    )
