"""Réunions : planning (Admin, Manager), rappels à toute l'équipe, récapitulatifs (tout membre)."""

from typing import Any
from uuid import UUID
from zoneinfo import ZoneInfo

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import calendar, clock
from soon_ledger.core.errors import DomainError, Forbidden, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.meetings import domain
from soon_ledger.modules.meetings.models import Meeting, MeetingRecap
from soon_ledger.modules.meetings.schemas import (
    MeetingIn,
    MeetingOut,
    MeetingsOut,
    RecapIn,
    RecapOut,
)
from soon_ledger.modules.notifications import public as notifications
from soon_ledger.modules.organizations import public as organizations

ORGANIZERS = ("admin", "manager")
RECAP_LIMIT = 200


def _schedule(m: Meeting | MeetingIn) -> domain.Schedule:
    return domain.Schedule(tuple(m.weekdays), m.on_date, m.start_time, tuple(m.reminders))


def _meeting_out(m: Meeting, tz: str) -> MeetingOut:
    nxt = domain.next_occurrence(_schedule(m), tz, clock.now()) if m.active else None
    fields = {k: getattr(m, k) for k in MeetingIn.model_fields}
    return MeetingOut(**fields, id=m.id, created_by=m.created_by, next_at=nxt)


def _validated(body: MeetingIn) -> dict[str, Any]:
    data = body.model_dump()
    data["weekdays"] = sorted(set(body.weekdays))
    data["reminders"] = sorted(set(body.reminders), reverse=True)
    data["title"] = body.title.strip()
    if problem := domain.schedule_problem(_schedule(MeetingIn(**data))):
        raise DomainError("MEETING_INVALID", problem)
    return data


def _audit_view(data: dict[str, Any]) -> dict[str, Any]:
    return {k: (v.isoformat() if hasattr(v, "isoformat") else v) for k, v in data.items()}


async def overview(session: AsyncSession, ctx: RequestContext) -> MeetingsOut:
    tz = await organizations.organization_timezone(session, ctx.organization_id)
    meetings = await session.scalars(select(Meeting).order_by(Meeting.created_at))
    recaps = await session.scalars(
        select(MeetingRecap)
        .order_by(MeetingRecap.held_on.desc(), MeetingRecap.created_at.desc())
        .limit(RECAP_LIMIT)
    )
    return MeetingsOut(
        timezone=tz,
        meetings=[_meeting_out(m, tz) for m in meetings],
        recaps=[RecapOut.model_validate(r, from_attributes=True) for r in recaps],
    )


async def create_meeting(
    session: AsyncSession, ctx: RequestContext, body: MeetingIn
) -> MeetingsOut:
    ctx.require_any(*ORGANIZERS)
    data = _validated(body)
    meeting = Meeting(organization_id=ctx.organization_id, created_by=ctx.user_id, **data)
    session.add(meeting)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="meeting.created",
        object_type="meeting",
        object_id=meeting.id,
        after=_audit_view(data),
    )
    return await overview(session, ctx)


async def update_meeting(
    session: AsyncSession, ctx: RequestContext, meeting_id: UUID, body: MeetingIn
) -> MeetingsOut:
    ctx.require_any(*ORGANIZERS)
    meeting = await session.get(Meeting, meeting_id)
    if meeting is None:
        raise NotFound("MEETING_NOT_FOUND", "Réunion introuvable.")
    data = _validated(body)
    before = _audit_view({k: getattr(meeting, k) for k in data})
    for k, v in data.items():
        setattr(meeting, k, v)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="meeting.updated",
        object_type="meeting",
        object_id=meeting.id,
        before=before,
        after=_audit_view(data),
    )
    return await overview(session, ctx)


async def _own_recap(session: AsyncSession, ctx: RequestContext, recap_id: UUID) -> MeetingRecap:
    recap = await session.get(MeetingRecap, recap_id)
    if recap is None:
        raise NotFound("RECAP_NOT_FOUND", "Récapitulatif introuvable.")
    if recap.created_by != ctx.user_id and not ctx.has_any("admin"):
        raise Forbidden(
            "NOT_AUTHOR", "Seuls son auteur ou un Admin peuvent modifier ce récapitulatif."
        )
    return recap


async def _check_meeting(session: AsyncSession, meeting_id: UUID | None) -> None:
    if meeting_id is not None and await session.get(Meeting, meeting_id) is None:
        raise NotFound("MEETING_NOT_FOUND", "Réunion introuvable.")


def _recap_data(body: RecapIn) -> dict[str, Any]:
    url = body.recording_url.strip()
    if url and not url.startswith(("https://", "http://")):
        raise DomainError(
            "RECAP_INVALID", "Le lien de l'enregistrement doit commencer par https://."
        )
    return body.model_dump() | {"title": body.title.strip(), "recording_url": url}


async def create_recap(session: AsyncSession, ctx: RequestContext, body: RecapIn) -> MeetingsOut:
    await _check_meeting(session, body.meeting_id)
    recap = MeetingRecap(
        organization_id=ctx.organization_id, created_by=ctx.user_id, **_recap_data(body)
    )
    session.add(recap)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="meeting.recap_created",
        object_type="meeting_recap",
        object_id=recap.id,
        after={"title": recap.title, "held_on": recap.held_on.isoformat()},
    )
    return await overview(session, ctx)


async def update_recap(
    session: AsyncSession, ctx: RequestContext, recap_id: UUID, body: RecapIn
) -> MeetingsOut:
    recap = await _own_recap(session, ctx, recap_id)
    await _check_meeting(session, body.meeting_id)
    for k, v in _recap_data(body).items():
        setattr(recap, k, v)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="meeting.recap_updated",
        object_type="meeting_recap",
        object_id=recap.id,
        after={"title": recap.title, "held_on": recap.held_on.isoformat()},
    )
    return await overview(session, ctx)


async def delete_recap(session: AsyncSession, ctx: RequestContext, recap_id: UUID) -> None:
    recap = await _own_recap(session, ctx, recap_id)
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="meeting.recap_deleted",
        object_type="meeting_recap",
        object_id=recap.id,
        before={"title": recap.title, "held_on": recap.held_on.isoformat()},
    )
    await session.delete(recap)
    await session.flush()


async def send_reminders(session: AsyncSession, org_id: UUID) -> int:
    """Job : rappels dus maintenant, à tous les membres actifs (idempotent par clé de rappel)."""
    tz = await organizations.organization_timezone(session, org_id)
    now = clock.now()
    meetings = list(await session.scalars(select(Meeting).where(Meeting.active)))
    if not meetings:
        return 0
    members = [m.user_id for m in await organizations.active_members(session, org_id)]
    sent = 0
    for meeting in meetings:
        for at, minutes in domain.due_reminders(_schedule(meeting), tz, now):
            sent += await notifications.notify(
                session,
                org_id=org_id,
                recipients=members,
                kind=notifications.Kind.MEETING_REMINDER,
                subject_type="meeting",
                subject_id=meeting.id,
                actor_id=None,
                data={
                    "title": meeting.title,
                    "at": at.isoformat(),
                    "due": calendar.local_date(at, tz),
                    "time": at.astimezone(ZoneInfo(tz)).strftime("%H:%M"),
                    "location": meeting.location,
                },
                dedupe_key=f"meeting:{meeting.id}:{at.isoformat()}:{minutes}",
            )
    return sent
