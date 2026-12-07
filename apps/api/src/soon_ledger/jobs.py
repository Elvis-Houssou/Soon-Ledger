"""Traitements planifiés, lancés par le cron de l'hébergeur (ADR 010).

    python -m soon_ledger.jobs deadlines     # rappels J-1 (une fois par jour, le matin)
    python -m soon_ledger.jobs send_outbox   # envoi des e-mails en attente (toutes les minutes)
    python -m soon_ledger.jobs meeting_reminders  # rappels de réunion (toutes les minutes)

Chaque job est idempotent : relancé, il ne crée aucun doublon. Il parcourt les organisations
une par une, avec le contexte RLS de chacune (le rôle applicatif reste soumis au RLS).
"""

import asyncio
import logging
import sys
from collections.abc import Awaitable, Callable
from datetime import timedelta
from uuid import UUID

from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import calendar, clock
from soon_ledger.core.db import SessionLocal, set_request_context
from soon_ledger.modules.meetings import public as meetings
from soon_ledger.modules.notifications import public as notifications
from soon_ledger.modules.organizations import public as organizations
from soon_ledger.modules.work import public as work

log = logging.getLogger("soon_ledger.jobs")

Job = Callable[[AsyncSession, UUID], Awaitable[int]]


async def deadlines(session: AsyncSession, org_id: UUID) -> int:
    org = await organizations.organization_brief(session, org_id)
    tomorrow = calendar.local_date(clock.now(), org.timezone) + timedelta(days=1)
    created = 0
    for task in await work.open_tasks_due(session, tomorrow):
        created += await notifications.notify(
            session,
            org_id=org_id,
            recipients=[task.assignee_id],
            kind=notifications.Kind.TASK_DUE_SOON,
            subject_type="task",
            subject_id=task.id,
            actor_id=None,
            data={"title": task.title, "due": task.due_date},
            dedupe_key=f"due:{task.id}:{task.due_date.isoformat()}",
        )
    return created


async def send_outbox(session: AsyncSession, org_id: UUID) -> int:
    sent, failed = await notifications.send_outbox(session)
    if failed:
        log.warning("outbox %s : %d échec(s), nouvel essai au prochain passage", org_id, failed)
    return sent


async def meeting_reminders(session: AsyncSession, org_id: UUID) -> int:
    return await meetings.send_reminders(session, org_id)


JOBS: dict[str, Job] = {
    "deadlines": deadlines,
    "send_outbox": send_outbox,
    "meeting_reminders": meeting_reminders,
}


async def run(name: str) -> int:
    job = JOBS[name]
    async with SessionLocal() as session, session.begin():
        org_ids = list(await session.scalars(text("SELECT id FROM job_organization_ids()")))
    total = 0
    for org_id in org_ids:
        # Une transaction par organisation : un échec n'empêche pas les autres.
        try:
            async with SessionLocal() as session, session.begin():
                await set_request_context(session, org_id, None)
                total += await job(session, org_id)
        except Exception:
            log.exception("job %s : échec pour l'organisation %s", name, org_id)
    log.info("job %s : %d élément(s) traité(s)", name, total)
    return total


if __name__ == "__main__":
    if len(sys.argv) != 2 or sys.argv[1] not in JOBS:
        sys.exit(f"usage : python -m soon_ledger.jobs {{{'|'.join(JOBS)}}}")
    logging.basicConfig(level=logging.INFO)
    asyncio.run(run(sys.argv[1]))
