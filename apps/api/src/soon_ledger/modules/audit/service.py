"""Lecture du journal d'audit : filtres, pagination par curseur, export CSV, vérification."""

import csv
import io
import json
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from uuid import UUID

from sqlalchemy import Select, select, tuple_
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import calendar
from soon_ledger.core.errors import DomainError
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit.domain import chain_hash
from soon_ledger.modules.audit.models import AuditEvent
from soon_ledger.modules.audit.schemas import AuditEventOut, AuditIntegrityOut, AuditPageOut
from soon_ledger.modules.organizations import public as organizations

# Voir tout le journal (MVP §4). Les autres rôles ne voient que leurs propres actions.
FULL_VIEW = ("admin", "decider")
PAGE_SIZE = 50


@dataclass(frozen=True)
class Filters:
    start: date | None = None
    end: date | None = None
    actor: UUID | None = None
    category: str | None = None  # préfixe de l'action : task, breach, finance, membership…


async def _query(session: AsyncSession, ctx: RequestContext, f: Filters) -> Select[AuditEvent]:
    q = select(AuditEvent).where(AuditEvent.organization_id == ctx.organization_id)
    if not ctx.has_any(*FULL_VIEW):
        q = q.where(AuditEvent.actor_user_id == ctx.user_id)
    elif f.actor:
        q = q.where(AuditEvent.actor_user_id == f.actor)
    if f.category:
        q = q.where(AuditEvent.action.startswith(f"{f.category}."))
    if f.start or f.end:
        tz = await organizations.organization_timezone(session, ctx.organization_id)
        if f.start:
            q = q.where(AuditEvent.occurred_at >= calendar.start_of_day(f.start, tz))
        if f.end:
            q = q.where(
                AuditEvent.occurred_at < calendar.start_of_day(f.end + timedelta(days=1), tz)
            )
    return q.order_by(AuditEvent.occurred_at.desc(), AuditEvent.id.desc())


def _out(e: AuditEvent, names: dict[UUID, str]) -> AuditEventOut:
    return AuditEventOut(
        id=e.id,
        occurred_at=e.occurred_at,
        actor_user_id=e.actor_user_id,
        actor_name=names.get(e.actor_user_id) if e.actor_user_id else None,
        action=e.action,
        object_type=e.object_type,
        object_id=e.object_id,
        before=e.before,
        after=e.after,
    )


def _parse_cursor(cursor: str) -> tuple[datetime, UUID]:
    try:
        at, event_id = cursor.split("_", 1)
        return datetime.fromisoformat(at), UUID(event_id)
    except ValueError as exc:
        raise DomainError("CURSOR_INVALID", "Curseur de pagination invalide.") from exc


async def page(
    session: AsyncSession, ctx: RequestContext, f: Filters, cursor: str | None
) -> AuditPageOut:
    q = await _query(session, ctx, f)
    if cursor:
        q = q.where(tuple_(AuditEvent.occurred_at, AuditEvent.id) < tuple_(*_parse_cursor(cursor)))
    rows = list(await session.scalars(q.limit(PAGE_SIZE + 1)))
    names = await organizations.member_names(session, ctx.organization_id)
    more = len(rows) > PAGE_SIZE
    rows = rows[:PAGE_SIZE]
    last = rows[-1] if more else None
    return AuditPageOut(
        items=[_out(e, names) for e in rows],
        next_cursor=f"{last.occurred_at.isoformat()}_{last.id}" if last else None,
    )


async def export_csv(session: AsyncSession, ctx: RequestContext, f: Filters) -> str:
    """shortcut: CSV construit en mémoire ; passer en flux si un journal dépasse ~100 000 lignes."""
    names = await organizations.member_names(session, ctx.organization_id)
    out = io.StringIO()
    writer = csv.writer(out)
    writer.writerow(
        ["occurred_at", "actor", "action", "object_type", "object_id", "before", "after", "hash"]
    )
    for e in await session.scalars(await _query(session, ctx, f)):
        writer.writerow(
            [
                e.occurred_at.isoformat(),
                names.get(e.actor_user_id, "") if e.actor_user_id else "",
                e.action,
                e.object_type,
                e.object_id,
                json.dumps(e.before, ensure_ascii=False) if e.before is not None else "",
                json.dumps(e.after, ensure_ascii=False) if e.after is not None else "",
                e.hash,
            ]
        )
    # BOM : Excel ouvre alors le fichier en UTF-8 (accents corrects).
    return "\ufeff" + out.getvalue()


async def integrity(session: AsyncSession, ctx: RequestContext) -> AuditIntegrityOut:
    """Recalcule toute la chaîne de l'organisation.

    shortcut: relit tout le journal à chaque appel ; mettre en cache par dernier hash si lent.
    """
    ctx.require_any(*FULL_VIEW)
    events = await session.scalars(
        select(AuditEvent)
        .where(AuditEvent.organization_id == ctx.organization_id)
        .order_by(AuditEvent.occurred_at, AuditEvent.id)
    )
    prev: str | None = None
    count = 0
    for e in events:
        count += 1
        expected = chain_hash(
            prev,
            organization_id=e.organization_id,
            actor_user_id=e.actor_user_id,
            action=e.action,
            object_type=e.object_type,
            object_id=e.object_id,
            before=e.before,
            after=e.after,
            occurred_at=e.occurred_at,
        )
        if e.prev_hash != prev or e.hash != expected:
            return AuditIntegrityOut(ok=False, count=count, broken_event_id=e.id)
        prev = e.hash
    return AuditIntegrityOut(ok=True, count=count, broken_event_id=None)
