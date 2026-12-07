from uuid import UUID

from fastapi import APIRouter, status

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.work import repository as repo
from soon_ledger.modules.work import service
from soon_ledger.modules.work.schemas import (
    BlockerIn,
    CommentIn,
    CommentOut,
    ProjectIn,
    ProjectOut,
    ProjectUpdate,
    StatusChange,
    TaskEventOut,
    TaskIn,
    TaskOut,
    TaskUpdate,
    WorkAreaIn,
    WorkAreaOut,
)

router = APIRouter(prefix="/api/v1/orgs/{org_id}", tags=["work"])


@router.get("/work-areas")
async def list_work_areas(ctx: OrgContext, session: DbSession) -> list[WorkAreaOut]:
    return [WorkAreaOut(id=a.id, name=a.name) for a in await repo.list_work_areas(session)]


@router.post("/work-areas", status_code=status.HTTP_201_CREATED)
async def create_work_area(body: WorkAreaIn, ctx: OrgContext, session: DbSession) -> WorkAreaOut:
    area = await service.create_work_area(session, ctx, body.name)
    return WorkAreaOut(id=area.id, name=area.name)


@router.get("/projects")
async def list_projects(ctx: OrgContext, session: DbSession) -> list[ProjectOut]:
    return await service.list_projects(session)


@router.post("/projects", status_code=status.HTTP_201_CREATED)
async def create_project(body: ProjectIn, ctx: OrgContext, session: DbSession) -> ProjectOut:
    return await service.create_project(session, ctx, body)


@router.patch("/projects/{project_id}")
async def update_project(
    project_id: UUID, body: ProjectUpdate, ctx: OrgContext, session: DbSession
) -> ProjectOut:
    return await service.update_project(session, ctx, project_id, body)


@router.get("/tasks")
async def list_tasks(ctx: OrgContext, session: DbSession) -> list[TaskOut]:
    return await service.list_tasks(session, ctx)


@router.post("/tasks", status_code=status.HTTP_201_CREATED)
async def create_task(body: TaskIn, ctx: OrgContext, session: DbSession) -> TaskOut:
    return await service.create_task(session, ctx, body)


@router.get("/tasks/{task_id}")
async def get_task(task_id: UUID, ctx: OrgContext, session: DbSession) -> TaskOut:
    return await service.get_task(session, ctx, task_id)


@router.patch("/tasks/{task_id}")
async def update_task(
    task_id: UUID, body: TaskUpdate, ctx: OrgContext, session: DbSession
) -> TaskOut:
    return await service.update_task(session, ctx, task_id, body)


@router.post("/tasks/{task_id}/status")
async def change_status(
    task_id: UUID, body: StatusChange, ctx: OrgContext, session: DbSession
) -> TaskOut:
    return await service.change_status_direct(session, ctx, task_id, body.status, body.reason)


@router.post("/tasks/{task_id}/blocker")
async def raise_blocker(
    task_id: UUID, body: BlockerIn, ctx: OrgContext, session: DbSession
) -> TaskOut:
    return await service.raise_blocker(session, ctx, task_id, body.reason)


@router.post("/tasks/{task_id}/blocker/lift")
async def lift_blocker(task_id: UUID, ctx: OrgContext, session: DbSession) -> TaskOut:
    return await service.lift_blocker(session, ctx, task_id)


@router.get("/tasks/{task_id}/comments")
async def list_comments(task_id: UUID, ctx: OrgContext, session: DbSession) -> list[CommentOut]:
    return [
        CommentOut.model_validate(c, from_attributes=True)
        for c in await service.list_comments(session, task_id)
    ]


@router.post("/tasks/{task_id}/comments", status_code=status.HTTP_201_CREATED)
async def add_comment(
    task_id: UUID, body: CommentIn, ctx: OrgContext, session: DbSession
) -> CommentOut:
    comment = await service.add_comment(session, ctx, task_id, body.body)
    return CommentOut.model_validate(comment, from_attributes=True)


@router.get("/tasks/{task_id}/events")
async def list_events(task_id: UUID, ctx: OrgContext, session: DbSession) -> list[TaskEventOut]:
    return [
        TaskEventOut.model_validate(e, from_attributes=True)
        for e in await service.list_events(session, task_id)
    ]
