"""Cas d'usage financiers : réglages, journal, récapitulatif, clôture, soldes d'ouverture."""

from dataclasses import asdict
from datetime import date
from typing import Any
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import calendar, clock
from soon_ledger.core.errors import Conflict, DomainError, Forbidden, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.files import public as files
from soon_ledger.modules.finance.domain import (
    Entry,
    EventKind,
    Line,
    Overflow,
    Settings,
    distribute,
    is_eligible,
    lines_for,
    month_start,
    next_month,
)
from soon_ledger.modules.finance.models import FinanceSettings, FinancialEvent, MonthClose
from soon_ledger.modules.finance.schemas import (
    DistributionOut,
    EnableIn,
    EventIn,
    EventOut,
    FinanceSettingsIn,
    FinanceSettingsOut,
    LineOut,
    MonthOut,
    OpeningIn,
)
from soon_ledger.modules.organizations import public as organizations

DEFAULTS = Settings(monthly_cap=None, overflow=Overflow.NEXT_MONTH, fund_share_pct=50)
PRIVILEGED = ("admin", "decider")


# --- Outils --------------------------------------------------------------------------


async def _settings(session: AsyncSession) -> Settings:
    row = await session.scalar(
        select(FinanceSettings).order_by(FinanceSettings.created_at.desc()).limit(1)
    )
    if row is None:
        return DEFAULTS
    return Settings(row.monthly_cap, row.overflow, row.fund_share_pct)


async def _require_enabled(session: AsyncSession, org_id: UUID) -> str:
    rules = await organizations.organization_rules(session, org_id)
    if not rules.finance_enabled:
        raise Forbidden("FINANCE_DISABLED", "Le module financier n'est pas activé.")
    return rules.timezone


async def _require_privileged(session: AsyncSession, ctx: RequestContext) -> None:
    """Action sensible : le rôle est relu en base, pas seulement dans le jeton."""
    profile = await organizations.member_profile(session, ctx.organization_id, ctx.user_id)
    if profile is None or not profile.roles.intersection(PRIVILEGED):
        raise Forbidden("ROLE_REQUIRED", "Seuls un Admin ou un Décideur peuvent le faire.")


def _current_month(tz: str) -> date:
    return month_start(calendar.local_date(clock.now(), tz))


async def _events(session: AsyncSession) -> list[FinancialEvent]:
    return list(
        await session.scalars(
            select(FinancialEvent).order_by(FinancialEvent.created_at, FinancialEvent.id)
        )
    )


def _entries(events: list[FinancialEvent]) -> list[Entry]:
    return [Entry(e.person_id, e.kind, e.amount, e.month) for e in events]


def _event_out(e: FinancialEvent, cancelled: set[UUID]) -> EventOut:
    return EventOut(
        id=e.id,
        person_id=e.person_id,
        kind=e.kind,
        amount=e.amount,
        month=e.month,
        breach_id=e.breach_id,
        cancels_id=e.cancels_id,
        cancelled=e.id in cancelled,
        reference=e.reference,
        note=e.note,
        file_id=e.file_id,
        created_by=e.created_by,
        created_at=e.created_at,
    )


async def _add_event(
    session: AsyncSession,
    org_id: UUID,
    *,
    key: str,
    person_id: UUID,
    kind: EventKind,
    amount: int,
    month: date,
    by: UUID | None,
    **extra: Any,
) -> tuple[FinancialEvent, bool]:
    """Idempotent : la même clé renvoie l'écriture existante (False = rien de créé)."""
    existing = await session.scalar(
        select(FinancialEvent).where(FinancialEvent.idempotency_key == key)
    )
    if existing is not None:
        return existing, False
    event = FinancialEvent(
        organization_id=org_id,
        person_id=person_id,
        kind=kind,
        amount=amount,
        month=month,
        idempotency_key=key,
        created_by=by,
        **extra,
    )
    session.add(event)
    await session.flush()
    await audit.record(
        session,
        organization_id=org_id,
        actor_user_id=by,
        action=f"finance.{kind.value}",
        object_type="financial_event",
        object_id=event.id,
        after={
            "person_id": str(person_id),
            "amount": amount,
            "month": month.isoformat(),
            **{k: str(v) for k, v in extra.items() if v is not None},
        },
    )
    return event, True


# --- Réglages et activation ------------------------------------------------------------


async def get_settings(session: AsyncSession, ctx: RequestContext) -> FinanceSettingsOut:
    s = await _settings(session)
    rules = await organizations.organization_rules(session, ctx.organization_id)
    return FinanceSettingsOut(
        monthly_cap=s.monthly_cap,
        overflow=s.overflow,
        fund_share_pct=s.fund_share_pct,
        enabled=rules.finance_enabled,
        terms_accepted_at=rules.finance_terms_accepted_at,
    )


async def change_settings(
    session: AsyncSession, ctx: RequestContext, body: FinanceSettingsIn
) -> FinanceSettingsOut:
    """Nouveaux réglages, sans effet rétroactif sur les mois déjà clôturés (instantanés figés)."""
    ctx.require_any("admin")
    row = FinanceSettings(
        organization_id=ctx.organization_id,
        monthly_cap=body.monthly_cap,
        overflow=body.overflow,
        fund_share_pct=body.fund_share_pct,
        created_by=ctx.user_id,
    )
    session.add(row)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="finance.settings_changed",
        object_type="finance_settings",
        object_id=row.id,
        after=body.model_dump(mode="json"),
    )
    return await get_settings(session, ctx)


async def set_enabled(
    session: AsyncSession, ctx: RequestContext, enabled: bool, body: EnableIn | None = None
) -> FinanceSettingsOut:
    if enabled and not (body and body.accept_terms):
        raise DomainError(
            "FINANCE_TERMS_REQUIRED", "La mention d'usage doit être acceptée pour activer."
        )
    await organizations.set_finance_enabled(session, ctx, enabled)
    return await get_settings(session, ctx)


# --- Journal ---------------------------------------------------------------------------


async def list_events(
    session: AsyncSession, ctx: RequestContext, month: date | None, person_id: UUID | None
) -> list[EventOut]:
    await _require_enabled(session, ctx.organization_id)
    events = await _events(session)
    cancelled = {e.cancels_id for e in events if e.cancels_id}
    if not ctx.has_any(*PRIVILEGED):
        person_id = ctx.user_id  # un membre ne voit que ses propres écritures
    out = [
        _event_out(e, cancelled)
        for e in events
        if (month is None or e.month == month) and (person_id is None or e.person_id == person_id)
    ]
    return out[::-1]


async def record_event(
    session: AsyncSession, ctx: RequestContext, body: EventIn, idempotency_key: str | None
) -> tuple[EventOut, bool]:
    tz = await _require_enabled(session, ctx.organization_id)
    await _require_privileged(session, ctx)
    if not idempotency_key or not 8 <= len(idempotency_key) <= 100:
        raise DomainError("IDEMPOTENCY_KEY_REQUIRED", "En-tête Idempotency-Key obligatoire.")
    key = f"manual:{idempotency_key}"
    events = await _events(session)
    replay = next((e for e in events if e.idempotency_key == key), None)
    if replay is not None:
        cancelled = {e.cancels_id for e in events if e.cancels_id}
        return _event_out(replay, cancelled), False

    members = {m.user_id for m in await organizations.active_members(session, ctx.organization_id)}
    if body.person_id not in members and all(e.person_id != body.person_id for e in events):
        raise NotFound("MEMBER_NOT_FOUND", "Personne introuvable dans l'organisation.")
    note = body.note.strip()
    month = _current_month(tz)
    kind = EventKind(body.kind)
    amount = body.amount
    if kind is EventKind.RECOVERY:
        (line,) = lines_for(_entries(events), [body.person_id], month, await _settings(session))
        if amount <= 0:
            raise DomainError("AMOUNT_INVALID", "Le montant doit être positif.")
        if amount > line.debt_end:
            raise DomainError(
                "RECOVERY_EXCEEDS_DEBT", "Le montant dépasse la dette restante de la personne."
            )
    elif kind is EventKind.CORRECTION:
        if amount == 0:
            raise DomainError("AMOUNT_INVALID", "Une correction ne peut pas être nulle.")
        if not note:
            raise DomainError("REASON_REQUIRED", "Le motif de la correction est obligatoire.")
    else:
        target = next((e for e in events if e.id == body.cancels_id), None)
        if target is None or target.kind is not EventKind.FINE_DUE:
            raise NotFound("FINE_NOT_FOUND", "Sanction à annuler introuvable.")
        if target.person_id != body.person_id:
            raise DomainError("FINE_NOT_FOUND", "Cette sanction concerne une autre personne.")
        if any(e.cancels_id == target.id for e in events):
            raise Conflict("FINE_ALREADY_CANCELLED", "Cette sanction est déjà annulée.")
        if not note:
            raise DomainError("REASON_REQUIRED", "Le motif de l'annulation est obligatoire.")
        amount = target.amount
    if body.file_id is not None:
        await files.confirmed_file(session, body.file_id)
    event, _ = await _add_event(
        session,
        ctx.organization_id,
        key=key,
        person_id=body.person_id,
        kind=kind,
        amount=amount,
        month=month,
        by=ctx.user_id,
        cancels_id=body.cancels_id if kind is EventKind.CANCELLATION else None,
        reference=(body.reference or "").strip() or None,
        note=note,
        file_id=body.file_id,
    )
    return _event_out(event, set()), True


async def record_fine(
    session: AsyncSession,
    *,
    org_id: UUID,
    person_id: UUID,
    amount: int,
    breach_id: UUID,
    by: UUID,
    reference: str,
) -> None:
    """Appelé quand une amende est décidée : écriture « sanction due » (une seule par dossier)."""
    tz = (await organizations.organization_rules(session, org_id)).timezone
    await _add_event(
        session,
        org_id,
        key=f"breach:{breach_id}",
        person_id=person_id,
        kind=EventKind.FINE_DUE,
        amount=amount,
        month=_current_month(tz),
        by=by,
        breach_id=breach_id,
        reference=reference[:200],
    )


async def opening_balances(
    session: AsyncSession, ctx: RequestContext, body: OpeningIn
) -> list[EventOut]:
    """Reprise de l'historique (Notion) : dette et excédent en attente, une fois par personne."""
    tz = await _require_enabled(session, ctx.organization_id)
    ctx.require_any("admin")
    members = {m.user_id for m in await organizations.active_members(session, ctx.organization_id)}
    events = await _events(session)
    month = _current_month(tz)
    out = []
    for b in body.balances:
        if b.person_id not in members:
            raise NotFound("MEMBER_NOT_FOUND", "Personne introuvable dans l'organisation.")
        if any(e.person_id == b.person_id for e in events):
            raise Conflict(
                "OPENING_ALREADY_SET",
                "Cette personne a déjà des écritures : utilisez une correction.",
            )
        for kind, amount in ((EventKind.CORRECTION, b.debt), (EventKind.FINE_DUE, b.pending)):
            if amount:
                event, _ = await _add_event(
                    session,
                    ctx.organization_id,
                    key=f"opening:{b.person_id}:{kind.value}",
                    person_id=b.person_id,
                    kind=kind,
                    amount=amount,
                    month=month,
                    by=ctx.user_id,
                    reference=body.reference.strip(),
                    note=body.reference.strip(),
                )
                out.append(_event_out(event, set()))
    return out


# --- Récapitulatif et clôture ----------------------------------------------------------


async def _closes(session: AsyncSession) -> list[MonthClose]:
    return list(await session.scalars(select(MonthClose).order_by(MonthClose.month)))


def _can_close(month: date, current: date, closes: list[MonthClose]) -> bool:
    """Un mois terminé, pas encore clôturé, et les clôtures se suivent sans trou."""
    if month >= current or any(c.month == month for c in closes):
        return False
    return not closes or month == next_month(closes[-1].month)


async def _compute(
    session: AsyncSession, org_id: UUID, month: date, closes: list[MonthClose]
) -> tuple[list[Line], DistributionOut, Settings]:
    s = await _settings(session)
    members = await organizations.active_members(session, org_id)
    events = await _events(session)
    lines = lines_for(_entries(events), [m.user_id for m in members], month, s)
    previous = [c for c in closes if c.month < month]
    pending_in = previous[-1].snapshot["distribution"]["pending_out"] if previous else 0
    by_person = {x.person_id: x for x in lines}
    # shortcut: éligibles = Décideurs actifs (cofondateurs chez Émetis) ; à paramétrer si besoin.
    eligible = [
        m.user_id for m in members if "decider" in m.roles and is_eligible(by_person[m.user_id])
    ]
    d = distribute(sum(x.recovered for x in lines), s.fund_share_pct, pending_in, eligible)
    return lines, DistributionOut.model_validate(asdict(d)), s


def _settings_in(s: Settings) -> FinanceSettingsIn:
    return FinanceSettingsIn(
        monthly_cap=s.monthly_cap, overflow=s.overflow, fund_share_pct=s.fund_share_pct
    )


async def month_summary(session: AsyncSession, ctx: RequestContext, month: date) -> MonthOut:
    tz = await _require_enabled(session, ctx.organization_id)
    month = month_start(month)
    current = _current_month(tz)
    closes = await _closes(session)
    closed = next((c for c in closes if c.month == month), None)
    if closed is not None:
        snap = closed.snapshot
        lines = [LineOut.model_validate(x) for x in snap["lines"]]
        distribution: DistributionOut | None = DistributionOut.model_validate(snap["distribution"])
        settings = FinanceSettingsIn.model_validate(snap["settings"])
    else:
        raw, distribution, s = await _compute(session, ctx.organization_id, month, closes)
        lines = [LineOut.model_validate(asdict(x)) for x in raw]
        settings = _settings_in(s)
    privileged = ctx.has_any(*PRIVILEGED)
    if not privileged:
        lines = [x for x in lines if x.person_id == ctx.user_id]
        distribution = None
    return MonthOut(
        month=month,
        current_month=current,
        closed=closed is not None,
        closed_at=closed.closed_at if closed else None,
        closed_by=closed.closed_by if closed else None,
        can_close=privileged and _can_close(month, current, closes),
        lines=lines,
        distribution=distribution,
        settings=settings,
    )


async def close_month(session: AsyncSession, ctx: RequestContext, month: date) -> MonthOut:
    tz = await _require_enabled(session, ctx.organization_id)
    await _require_privileged(session, ctx)
    month = month_start(month)
    current = _current_month(tz)
    closes = await _closes(session)
    if any(c.month == month for c in closes):
        raise Conflict("MONTH_ALREADY_CLOSED", "Ce mois est déjà clôturé.")
    if month >= current:
        raise DomainError("MONTH_NOT_OVER", "On ne clôture qu'un mois terminé.")
    if not _can_close(month, current, closes):
        raise DomainError("MONTH_ORDER", "Clôturez d'abord les mois précédents.")
    lines, distribution, s = await _compute(session, ctx.organization_id, month, closes)
    snapshot = {
        "lines": [{**asdict(x), "person_id": str(x.person_id)} for x in lines],
        "distribution": distribution.model_dump(mode="json"),
        "settings": _settings_in(s).model_dump(mode="json"),
    }
    row = MonthClose(
        organization_id=ctx.organization_id, month=month, snapshot=snapshot, closed_by=ctx.user_id
    )
    session.add(row)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="finance.month_closed",
        object_type="finance_month_close",
        object_id=row.id,
        after={"month": month.isoformat(), "distribution": snapshot["distribution"]},
    )
    return await month_summary(session, ctx, month)
