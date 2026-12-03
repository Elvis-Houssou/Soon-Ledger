"""Requêtes du module work. Le contexte RLS est toujours posé par l'appelant."""

from collections.abc import Sequence
from uuid import UUID

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.modules.work.models import (
    Project,
    ProjectMember,
    Task,
    TaskBlocker,
    TaskComment,
    TaskEvent,
    WorkArea,
)

# shortcut: liste complète sans pagination (organisations de quelques dizaines de personnes) ;
# paginer côté API quand une organisation dépassera quelques milliers de tâches.
TASK_LIST_LIMIT = 2000


async def list_tasks(session: AsyncSession) -> list[Task]:
    result = await session.scalars(
        select(Task).order_by(Task.due_date, Task.created_at).limit(TASK_LIST_LIMIT)
    )
    return list(result)


async def task_for_update(session: AsyncSession, task_id: UUID) -> Task | None:
    """Verrouille la ligne : deux changements de statut simultanés ne se croisent pas."""
    return await session.get(Task, task_id, with_for_update=True)


async def comment_counts(session: AsyncSession, task_ids: Sequence[UUID]) -> dict[UUID, int]:
    if not task_ids:
        return {}
    rows = await session.execute(
        select(TaskComment.task_id, func.count())
        .where(TaskComment.task_id.in_(task_ids))
        .group_by(TaskComment.task_id)
    )
    return {task_id: count for task_id, count in rows.all()}


async def open_blockers(session: AsyncSession, task_ids: Sequence[UUID]) -> dict[UUID, TaskBlocker]:
    if not task_ids:
        return {}
    result = await session.scalars(
        select(TaskBlocker).where(
            TaskBlocker.task_id.in_(task_ids), TaskBlocker.lifted_at.is_(None)
        )
    )
    return {b.task_id: b for b in result}


async def comments(session: AsyncSession, task_id: UUID) -> list[TaskComment]:
    result = await session.scalars(
        select(TaskComment).where(TaskComment.task_id == task_id).order_by(TaskComment.created_at)
    )
    return list(result)


async def events(session: AsyncSession, task_id: UUID) -> list[TaskEvent]:
    result = await session.scalars(
        select(TaskEvent)
        .where(TaskEvent.task_id == task_id)
        .order_by(TaskEvent.occurred_at.desc(), TaskEvent.id.desc())
    )
    return list(result)


async def list_projects(session: AsyncSession) -> list[Project]:
    return list(await session.scalars(select(Project).order_by(Project.name)))


async def project_members(
    session: AsyncSession, project_ids: Sequence[UUID]
) -> dict[UUID, list[UUID]]:
    members: dict[UUID, list[UUID]] = {pid: [] for pid in project_ids}
    if project_ids:
        rows = await session.execute(
            select(ProjectMember.project_id, ProjectMember.user_id).where(
                ProjectMember.project_id.in_(project_ids)
            )
        )
        for project_id, user_id in rows.all():
            members[project_id].append(user_id)
    return members


async def replace_project_members(
    session: AsyncSession, org_id: UUID, project_id: UUID, user_ids: set[UUID]
) -> None:
    await session.execute(delete(ProjectMember).where(ProjectMember.project_id == project_id))
    session.add_all(
        ProjectMember(organization_id=org_id, project_id=project_id, user_id=u) for u in user_ids
    )
    await session.flush()


async def list_work_areas(session: AsyncSession) -> list[WorkArea]:
    return list(await session.scalars(select(WorkArea).order_by(WorkArea.name)))
