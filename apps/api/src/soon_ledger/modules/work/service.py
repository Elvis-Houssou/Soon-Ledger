"""Cas d'usage du travail : projets, domaines, tâches, blocages, commentaires, historique."""

from collections.abc import Sequence
from dataclasses import dataclass
from datetime import date
from typing import Any
from uuid import UUID
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.core.errors import Conflict, DomainError, Forbidden, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.notifications import public as notifications
from soon_ledger.modules.organizations import public as organizations
from soon_ledger.modules.work import repository as repo
from soon_ledger.modules.work.domain import (
    REVIEWER_ROLES,
    TaskPeople,
    TaskStatus,
    TaskView,
    can_edit,
    clean_criteria,
    is_overdue,
    transition_problem,
)
from soon_ledger.modules.work.models import (
    Project,
    Task,
    TaskBlocker,
    TaskComment,
    TaskEvent,
    WorkArea,
)
from soon_ledger.modules.work.schemas import (
    BlockerOut,
    ProjectIn,
    ProjectOut,
    ProjectUpdate,
    TaskIn,
    TaskOut,
    TaskUpdate,
)

# --- Outils ----------------------------------------------------------------------


async def _today(session: AsyncSession, ctx: RequestContext) -> date:
    tz = await organizations.organization_timezone(session, ctx.organization_id)
    return clock.now().astimezone(ZoneInfo(tz)).date()


async def _require_members(
    session: AsyncSession, ctx: RequestContext, *user_ids: UUID | None
) -> None:
    wanted = {u for u in user_ids if u is not None}
    if wanted and await organizations.inactive_among(session, ctx.organization_id, wanted):
        raise DomainError(
            "NOT_A_MEMBER", "Cette personne n'est pas membre active de l'organisation."
        )


async def _require_refs(
    session: AsyncSession, project_id: UUID | None, work_area_id: UUID | None
) -> None:
    # Le RLS rend invisibles les objets d'une autre organisation : get() renvoie None.
    if project_id is not None and await session.get(Project, project_id) is None:
        raise NotFound("PROJECT_NOT_FOUND", "Projet introuvable.")
    if work_area_id is not None and await session.get(WorkArea, work_area_id) is None:
        raise NotFound("WORK_AREA_NOT_FOUND", "Domaine introuvable.")


def _people(task: Task) -> TaskPeople:
    return TaskPeople(task.assignee_id, task.assigned_by, task.created_by, task.reviewer_id)


def _json(value: Any) -> Any:
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, date):  # date et datetime
        return value.isoformat()
    return value


async def _event(
    session: AsyncSession, ctx: RequestContext, task: Task, kind: str, **data: Any
) -> None:
    await record_event(session, ctx, task.id, kind, **data)
    await _notify(session, ctx, task, kind, data)


async def _notify(
    session: AsyncSession, ctx: RequestContext, task: Task, kind: str, data: dict[str, Any]
) -> None:
    """Qui doit être prévenu d'un événement de tâche (l'auteur du geste ne l'est jamais)."""
    target = data.get("to")
    if kind in ("created", "assigned"):
        n, recipients = notifications.Kind.TASK_ASSIGNED, [task.assignee_id]
    elif kind == "status_changed" and target is TaskStatus.SUBMITTED:
        reviewers = [task.reviewer_id] if task.reviewer_id else [task.assigned_by, task.created_by]
        n, recipients = notifications.Kind.PROOF_SUBMITTED, reviewers
    elif kind == "status_changed" and target is TaskStatus.CHANGES_REQUESTED:
        n, recipients = notifications.Kind.CHANGES_REQUESTED, [task.assignee_id]
    elif kind == "status_changed" and target is TaskStatus.VALIDATED:
        n, recipients = notifications.Kind.TASK_VALIDATED, [task.assignee_id]
    else:
        return
    await notifications.notify(
        session,
        org_id=ctx.organization_id,
        recipients=recipients,
        kind=n,
        subject_type="task",
        subject_id=task.id,
        actor_id=ctx.user_id,
        data={"title": task.title, "due": task.due_date, "reason": data.get("reason") or ""},
    )


async def record_event(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, kind: str, **data: Any
) -> None:
    """Historique lisible de la tâche + événement d'audit chaîné."""
    data = {k: _json(v) for k, v in data.items()}
    now = clock.now()
    session.add(
        TaskEvent(
            organization_id=ctx.organization_id,
            task_id=task_id,
            actor_id=ctx.user_id,
            kind=kind,
            data=data,
            occurred_at=now,
        )
    )
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action=f"task.{kind}",
        object_type="task",
        object_id=task_id,
        after=data,
    )


async def task_view(session: AsyncSession, task_id: UUID, *, lock: bool = False) -> TaskView:
    """Ce que les autres modules ont besoin de savoir d'une tâche (statut, personnes)."""
    task = await _task(session, task_id, lock=lock)
    return TaskView(task.id, task.status, _people(task))


async def _task(session: AsyncSession, task_id: UUID, *, lock: bool = False) -> Task:
    task = await (repo.task_for_update(session, task_id) if lock else session.get(Task, task_id))
    if task is None:
        raise NotFound("TASK_NOT_FOUND", "Tâche introuvable.")
    return task


def _blocker_out(b: TaskBlocker | None) -> BlockerOut | None:
    return BlockerOut.model_validate(b, from_attributes=True) if b else None


async def _outs(session: AsyncSession, ctx: RequestContext, tasks: Sequence[Task]) -> list[TaskOut]:
    ids = [t.id for t in tasks]
    counts = await repo.comment_counts(session, ids)
    blockers = await repo.open_blockers(session, ids)
    today = await _today(session, ctx)
    return [
        TaskOut.model_validate(
            {
                **{c: getattr(t, c) for c in TaskOut.model_fields if hasattr(t, c)},
                "is_overdue": is_overdue(t.due_date, t.status, today),
                "comments_count": counts.get(t.id, 0),
                "open_blocker": _blocker_out(blockers.get(t.id)),
            }
        )
        for t in tasks
    ]


# --- Domaines ----------------------------------------------------------------------


async def create_work_area(session: AsyncSession, ctx: RequestContext, name: str) -> WorkArea:
    ctx.require_any(*REVIEWER_ROLES)
    area = WorkArea(organization_id=ctx.organization_id, name=name.strip())
    try:
        async with session.begin_nested():
            session.add(area)
            await session.flush()
    except IntegrityError as exc:
        raise Conflict("WORK_AREA_EXISTS", "Ce domaine existe déjà.") from exc
    return area


# --- Projets -----------------------------------------------------------------------


async def list_projects(session: AsyncSession) -> list[ProjectOut]:
    projects = await repo.list_projects(session)
    members = await repo.project_members(session, [p.id for p in projects])
    return [_project_out(p, members[p.id]) for p in projects]


def _project_out(p: Project, member_ids: list[UUID]) -> ProjectOut:
    return ProjectOut.model_validate(
        {
            **{c: getattr(p, c) for c in ProjectOut.model_fields if hasattr(p, c)},
            "member_ids": member_ids,
        }
    )


def _check_dates(start: date | None, end: date | None) -> None:
    if start and end and start > end:
        raise DomainError("INVALID_DATES", "La date de fin précède la date de début.")


async def create_project(session: AsyncSession, ctx: RequestContext, body: ProjectIn) -> ProjectOut:
    ctx.require_any(*REVIEWER_ROLES)
    owner = body.owner_id or ctx.user_id
    members = set(body.member_ids) | {owner}
    await _require_members(session, ctx, *members)
    _check_dates(body.start_date, body.end_date)
    project = Project(
        organization_id=ctx.organization_id,
        name=body.name.strip(),
        description=body.description,
        owner_id=owner,
        start_date=body.start_date,
        end_date=body.end_date,
        created_by=ctx.user_id,
    )
    session.add(project)
    await session.flush()
    await repo.replace_project_members(session, ctx.organization_id, project.id, members)
    await session.refresh(project)
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="project.created",
        object_type="project",
        object_id=project.id,
        after={"name": project.name, "owner": str(owner)},
    )
    return _project_out(project, sorted(members))


async def update_project(
    session: AsyncSession, ctx: RequestContext, project_id: UUID, body: ProjectUpdate
) -> ProjectOut:
    project = await session.get(Project, project_id)
    if project is None:
        raise NotFound("PROJECT_NOT_FOUND", "Projet introuvable.")
    if ctx.user_id != project.owner_id and not ctx.has_any("admin"):
        raise Forbidden("NOT_PROJECT_OWNER", "Seul le responsable du projet peut le modifier.")
    changes = body.model_dump(exclude_unset=True)
    member_ids = changes.pop("member_ids", None)
    if changes.get("name") is None:
        changes.pop("name", None)
    if changes.get("owner_id") is None:
        changes.pop("owner_id", None)
    if "status" in changes and changes["status"] is None:
        changes.pop("status")
    await _require_members(session, ctx, changes.get("owner_id"))
    for key, value in changes.items():
        setattr(project, key, value)
    _check_dates(project.start_date, project.end_date)
    members = (await repo.project_members(session, [project.id]))[project.id]
    if member_ids is not None:
        new_members = set(member_ids) | {project.owner_id}
        await _require_members(session, ctx, *new_members)
        await repo.replace_project_members(session, ctx.organization_id, project.id, new_members)
        members = sorted(new_members)
    await session.flush()
    await session.refresh(project)
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="project.updated",
        object_type="project",
        object_id=project.id,
        after={k: _json(v) for k, v in body.model_dump(exclude_unset=True).items()}
        | ({"member_ids": [str(m) for m in members]} if member_ids is not None else {}),
    )
    return _project_out(project, members)


# --- Tâches ------------------------------------------------------------------------


async def list_tasks(session: AsyncSession, ctx: RequestContext) -> list[TaskOut]:
    return await _outs(session, ctx, await repo.list_tasks(session))


async def get_task(session: AsyncSession, ctx: RequestContext, task_id: UUID) -> TaskOut:
    return (await _outs(session, ctx, [await _task(session, task_id)]))[0]


async def create_task(session: AsyncSession, ctx: RequestContext, body: TaskIn) -> TaskOut:
    """Tout membre crée et assigne une tâche à n'importe quel membre ; l'assignateur est tracé."""
    await _require_members(session, ctx, body.assignee_id, body.reviewer_id)
    await _require_refs(session, body.project_id, body.work_area_id)
    if body.reviewer_id is not None and body.reviewer_id == body.assignee_id:
        raise DomainError(
            "SELF_REVIEW", "La personne assignée ne peut pas être son propre reviewer."
        )
    task = Task(
        organization_id=ctx.organization_id,
        title=body.title.strip(),
        description=body.description,
        criteria=clean_criteria(body.criteria),
        assignee_id=body.assignee_id,
        created_by=ctx.user_id,
        assigned_by=ctx.user_id,
        assigned_at=clock.now(),
        reviewer_id=body.reviewer_id,
        due_date=body.due_date,
        priority=body.priority,
        project_id=body.project_id,
        work_area_id=body.work_area_id,
    )
    session.add(task)
    await session.flush()
    await session.refresh(task)
    await _event(
        session,
        ctx,
        task,
        "created",
        title=task.title,
        assignee_id=task.assignee_id,
        due_date=task.due_date,
    )
    return (await _outs(session, ctx, [task]))[0]


REQUIRED = ("title", "assignee_id", "due_date", "priority")


async def update_task(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, body: TaskUpdate
) -> TaskOut:
    task = await _task(session, task_id, lock=True)
    if not can_edit(ctx.user_id, ctx.roles, _people(task)):
        raise Forbidden("CANNOT_EDIT_TASK", "Vous ne pouvez pas modifier cette tâche.")
    if task.status in (TaskStatus.VALIDATED, TaskStatus.CANCELLED):
        raise Conflict("TASK_CLOSED", "Cette tâche est clôturée.")
    changes = body.model_dump(exclude_unset=True)
    if any(changes.get(k, "") is None for k in REQUIRED):
        raise DomainError(
            "FIELD_REQUIRED", "Titre, assigné, échéance et priorité sont obligatoires."
        )
    if "criteria" in changes:
        changes["criteria"] = clean_criteria(changes["criteria"] or [])
    if "title" in changes:
        changes["title"] = changes["title"].strip()
    if "description" in changes and changes["description"] is None:
        changes["description"] = ""
    changes = {k: v for k, v in changes.items() if getattr(task, k) != v}
    if not changes:
        return (await _outs(session, ctx, [task]))[0]

    await _require_members(session, ctx, changes.get("assignee_id"), changes.get("reviewer_id"))
    await _require_refs(session, changes.get("project_id"), changes.get("work_area_id"))
    assignee = changes.get("assignee_id", task.assignee_id)
    reviewer = changes.get("reviewer_id", task.reviewer_id)
    if reviewer is not None and reviewer == assignee:
        raise DomainError(
            "SELF_REVIEW", "La personne assignée ne peut pas être son propre reviewer."
        )

    before = {k: getattr(task, k) for k in changes}
    for key, value in changes.items():
        setattr(task, key, value)
    if "assignee_id" in changes:
        # Réassignation : on trace qui, à qui, quand.
        task.assigned_by = ctx.user_id
        task.assigned_at = clock.now()
        await _event(
            session,
            ctx,
            task,
            "assigned",
            **{"from": before["assignee_id"]},
            to=task.assignee_id,
        )
    if "due_date" in changes:
        await _event(
            session,
            ctx,
            task,
            "due_date_changed",
            **{"from": before["due_date"]},
            to=task.due_date,
        )
    if "criteria" in changes:
        await _event(
            session, ctx, task, "criteria_changed", **{"from": before["criteria"]}, to=task.criteria
        )
    others = sorted(set(changes) - {"assignee_id", "due_date", "criteria"})
    if others:
        await _event(
            session,
            ctx,
            task,
            "updated",
            fields=others,
            changes={
                k: {"from": _json(before[k]), "to": _json(changes[k])}
                for k in others
                if k != "description"
            },
        )
    await session.flush()
    await session.refresh(task)
    return (await _outs(session, ctx, [task]))[0]


# Soumission et revue passent par le module proofs (preuves complètes, revue tracée).
PROOF_GATED = frozenset({TaskStatus.SUBMITTED, TaskStatus.VALIDATED, TaskStatus.CHANGES_REQUESTED})


async def change_status_direct(
    session: AsyncSession,
    ctx: RequestContext,
    task_id: UUID,
    target: TaskStatus,
    reason: str | None,
) -> TaskOut:
    if target in PROOF_GATED:
        raise Conflict(
            "USE_PROOFS", "La soumission et la revue d'une tâche passent par les preuves."
        )
    return await change_status(session, ctx, task_id, target, reason)


async def change_status(
    session: AsyncSession,
    ctx: RequestContext,
    task_id: UUID,
    target: TaskStatus,
    reason: str | None,
) -> TaskOut:
    task = await _task(session, task_id, lock=True)
    blocked_cancel = task.status is TaskStatus.BLOCKED and target is TaskStatus.CANCELLED
    if target is TaskStatus.BLOCKED or (task.status is TaskStatus.BLOCKED and not blocked_cancel):
        raise Conflict("USE_BLOCKER", "Un blocage se signale et se lève avec son motif.")
    problem = transition_problem(
        task.status, target, user_id=ctx.user_id, roles=ctx.roles, people=_people(task)
    )
    if problem:
        raise Forbidden("TRANSITION_REFUSED", problem)
    reason = (reason or "").strip() or None
    if target in (TaskStatus.CHANGES_REQUESTED, TaskStatus.CANCELLED) and not reason:
        raise DomainError("REASON_REQUIRED", "Le motif est obligatoire.")
    previous = task.status
    now = clock.now()
    task.status = target
    if target is TaskStatus.IN_PROGRESS and task.started_at is None:
        task.started_at = now
    if target is TaskStatus.VALIDATED:
        task.validated_at, task.validated_by = now, ctx.user_id
    if target is TaskStatus.CANCELLED:
        task.cancel_reason = reason
        # Une tâche annulée ne garde pas de blocage ouvert.
        for blocker in (await repo.open_blockers(session, [task.id])).values():
            blocker.lifted_at, blocker.lifted_by = now, ctx.user_id
    await session.flush()
    await _event(
        session, ctx, task, "status_changed", **{"from": previous}, to=target, reason=reason
    )
    await session.refresh(task)
    return (await _outs(session, ctx, [task]))[0]


# --- Blocages ----------------------------------------------------------------------


async def raise_blocker(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, reason: str
) -> TaskOut:
    task = await _task(session, task_id, lock=True)
    if ctx.user_id != task.assignee_id:
        raise Forbidden("NOT_ASSIGNEE", "Seule la personne assignée signale un blocage.")
    if task.status not in (TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.CHANGES_REQUESTED):
        raise Conflict("CANNOT_BLOCK", "Cette tâche ne peut pas être bloquée maintenant.")
    previous = task.status
    session.add(
        TaskBlocker(
            organization_id=ctx.organization_id,
            task_id=task.id,
            reason=reason.strip(),
            raised_by=ctx.user_id,
            raised_at=clock.now(),
        )
    )
    task.status = TaskStatus.BLOCKED
    await session.flush()
    await _event(session, ctx, task, "blocker_raised", **{"from": previous}, reason=reason.strip())
    await session.refresh(task)
    return (await _outs(session, ctx, [task]))[0]


async def lift_blocker(session: AsyncSession, ctx: RequestContext, task_id: UUID) -> TaskOut:
    task = await _task(session, task_id, lock=True)
    people = _people(task)
    if ctx.user_id != task.assignee_id and not can_edit(ctx.user_id, ctx.roles, people):
        raise Forbidden("CANNOT_LIFT", "Vous ne pouvez pas lever ce blocage.")
    blocker = (await repo.open_blockers(session, [task.id])).get(task.id)
    if blocker is None or task.status is not TaskStatus.BLOCKED:
        raise Conflict("NOT_BLOCKED", "Cette tâche n'est pas bloquée.")
    blocker.lifted_at, blocker.lifted_by = clock.now(), ctx.user_id
    task.status = TaskStatus.IN_PROGRESS
    task.started_at = task.started_at or blocker.lifted_at
    await session.flush()
    await _event(session, ctx, task, "blocker_lifted", reason=blocker.reason)
    await session.refresh(task)
    return (await _outs(session, ctx, [task]))[0]


# --- Commentaires ------------------------------------------------------------------


async def add_comment(
    session: AsyncSession, ctx: RequestContext, task_id: UUID, body: str
) -> TaskComment:
    await _task(session, task_id)
    comment = TaskComment(
        organization_id=ctx.organization_id,
        task_id=task_id,
        author_id=ctx.user_id,
        body=body.strip(),
    )
    session.add(comment)
    await session.flush()
    await session.refresh(comment)
    return comment


async def list_comments(session: AsyncSession, task_id: UUID) -> list[TaskComment]:
    await _task(session, task_id)
    return await repo.comments(session, task_id)


async def list_events(session: AsyncSession, task_id: UUID) -> list[TaskEvent]:
    await _task(session, task_id)
    return await repo.events(session, task_id)


@dataclass(frozen=True)
class TaskDue:
    id: UUID
    title: str
    assignee_id: UUID
    due_date: date


async def open_tasks_due(session: AsyncSession, day: date) -> list[TaskDue]:
    """Tâches non closes dont l'échéance tombe ce jour-là (rappel J-1, organisation courante)."""
    rows = await session.scalars(
        select(Task).where(
            Task.due_date == day,
            Task.status.not_in((TaskStatus.VALIDATED, TaskStatus.CANCELLED, TaskStatus.SUBMITTED)),
        )
    )
    return [TaskDue(t.id, t.title, t.assignee_id, t.due_date) for t in rows]
