"""Cas d'usage des manquements : constater, se justifier, décider, retirer, suggérer."""

from collections.abc import Sequence
from datetime import datetime, timedelta
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import calendar, clock
from soon_ledger.core.errors import Conflict, DomainError, Forbidden, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.accountability import domain
from soon_ledger.modules.accountability.domain import FINAL, BreachStatus, Outcome
from soon_ledger.modules.accountability.models import Breach, Decision, Justification
from soon_ledger.modules.accountability.schemas import (
    BreachDetail,
    BreachIn,
    BreachItem,
    DecisionIn,
    DecisionOut,
    FileBrief,
    JustificationIn,
    JustificationOut,
    RuleBrief,
    Suggestion,
    WithdrawIn,
)
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.files import public as files
from soon_ledger.modules.finance import public as finance
from soon_ledger.modules.notifications import public as notifications
from soon_ledger.modules.organizations import public as organizations
from soon_ledger.modules.policy import public as policy
from soon_ledger.modules.rulebook import public as rulebook
from soon_ledger.modules.work import public as work

REPORTERS = ("admin", "decider", "manager")
OVERSEERS = frozenset({"admin", "decider"})  # voient tous les dossiers


def _rules(p: policy.Policy) -> domain.Rules:
    return domain.Rules(
        warning_first=p.warning_first,
        warning_scope=p.warning_scope.value,
        warning_window=p.warning_window.value,
        warning_window_length=p.warning_window_length,
        deciders_warning=p.deciders_warning,
        deciders_fine=p.deciders_fine,
        consequences=tuple(c.value for c in p.consequences),
    )


async def _audit(
    session: AsyncSession, ctx: RequestContext, action: str, breach: Breach, **after: object
) -> None:
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action=f"breach.{action}",
        object_type="breach",
        object_id=breach.id,
        after={k: str(v) if isinstance(v, UUID | datetime) else v for k, v in after.items()},
    )


def _brief(r: rulebook.RuleRef) -> RuleBrief:
    return RuleBrief(
        id=r.id,
        category=r.category,
        name=r.name,
        severity=r.severity,
        description=r.description,
        amount=r.amount,
        version_number=r.version_number,
    )


async def _counts(
    session: AsyncSession, model: type[Justification] | type[Decision], ids: Sequence[UUID]
) -> dict[UUID, int]:
    if not ids:
        return {}
    rows = await session.execute(
        select(model.breach_id, func.count())
        .where(model.breach_id.in_(ids))
        .group_by(model.breach_id)
    )
    return {bid: n for bid, n in rows}


def _visible(ctx: RequestContext, b: Breach, team: bool) -> bool:
    return team or ctx.user_id in (b.person_id, b.reported_by) or bool(ctx.roles & OVERSEERS)


async def _items(session: AsyncSession, breaches: Sequence[Breach]) -> list[BreachItem]:
    ids = [b.id for b in breaches]
    rules = await rulebook.rules_by_ids(session, {b.rule_id for b in breaches})
    justified, decided = (
        await _counts(session, Justification, ids),
        await _counts(session, Decision, ids),
    )
    now = clock.now()
    return [
        BreachItem(
            id=b.id,
            person_id=b.person_id,
            reported_by=b.reported_by,
            task_id=b.task_id,
            rule=_brief(rules[b.rule_id]),
            facts=b.facts,
            occurred_at=b.occurred_at,
            created_at=b.created_at,
            justification_due_at=b.justification_due_at,
            status=domain.effective_status(
                b.status, b.justification_due_at, now, decided.get(b.id, 0)
            ),
            outcome=b.outcome,
            amount=b.amount,
            closed_at=b.closed_at,
            justifications_count=justified.get(b.id, 0),
            decisions_count=decided.get(b.id, 0),
        )
        for b in breaches
    ]


async def list_breaches(session: AsyncSession, ctx: RequestContext) -> list[BreachItem]:
    team = (await policy.peek(session)).visibility is policy.Visibility.TEAM
    rows = await session.scalars(select(Breach).order_by(Breach.created_at.desc()))
    return await _items(session, [b for b in rows if _visible(ctx, b, team)])


async def _breach(
    session: AsyncSession, ctx: RequestContext, breach_id: UUID, *, lock: bool = False
) -> Breach:
    b = await session.get(Breach, breach_id, with_for_update=lock)
    team = (await policy.peek(session)).visibility is policy.Visibility.TEAM
    if b is None or not _visible(ctx, b, team):
        raise NotFound("BREACH_NOT_FOUND", "Dossier introuvable.")
    return b


async def _past_warnings(
    session: AsyncSession, person_id: UUID, exclude: UUID
) -> list[domain.PastWarning]:
    rows = list(
        await session.scalars(
            select(Breach).where(
                Breach.person_id == person_id,
                Breach.outcome == Outcome.WARNING,
                Breach.status == BreachStatus.DECIDED,
                Breach.id != exclude,
            )
        )
    )
    rules = await rulebook.rules_by_ids(session, {b.rule_id for b in rows})
    return [domain.PastWarning(b.closed_at, rules[b.rule_id].category) for b in rows if b.closed_at]


async def get_breach(session: AsyncSession, ctx: RequestContext, breach_id: UUID) -> BreachDetail:
    b = await _breach(session, ctx, breach_id)
    item = (await _items(session, [b]))[0]
    justifications = list(
        await session.scalars(
            select(Justification)
            .where(Justification.breach_id == b.id)
            .order_by(Justification.created_at)
        )
    )
    decisions = list(
        await session.scalars(
            select(Decision).where(Decision.breach_id == b.id).order_by(Decision.created_at)
        )
    )
    stored = await files.files_by_ids(session, {f for j in justifications for f in j.file_ids})
    rules = _rules(await policy.by_id(session, b.policy_version_id))
    org = await organizations.organization_rules(session, ctx.organization_id)
    active = domain.warning_active(
        await _past_warnings(session, b.person_id, b.id),
        b.occurred_at,
        item.rule.category,
        rules,
        org.timezone,
    )
    allowed = domain.allowed_outcomes(
        rules,
        finance_enabled=org.finance_enabled,
        rule_amount=item.rule.amount,
        active_warning=active,
    )
    voted = any(d.decider_id == ctx.user_id for d in decisions)
    can_decide = (
        "decider" in ctx.roles
        and ctx.user_id != b.person_id
        and not voted
        and domain.decidable(item.status, bool(justifications))
    )
    if decisions and can_decide:  # le second décideur confirme ou non la même issue
        allowed = [o for o in allowed if o in (decisions[0].outcome, Outcome.NONE)]
    return BreachDetail(
        **item.model_dump(),
        withdrawn_reason=b.withdrawn_reason,
        justifications=[
            JustificationOut(
                id=j.id,
                author_id=j.author_id,
                text=j.text,
                files=[
                    FileBrief.model_validate(stored[f], from_attributes=True)
                    for f in j.file_ids
                    if f in stored
                ],
                created_at=j.created_at,
            )
            for j in justifications
        ],
        decisions=[DecisionOut.model_validate(d, from_attributes=True) for d in decisions],
        warning_first=rules.warning_first,
        active_warning=active,
        required_deciders=(
            domain.required_deciders(rules, decisions[0].outcome) if decisions else None
        ),
        allowed_outcomes=allowed if can_decide else [],
        can_justify=ctx.user_id == b.person_id and domain.can_justify(item.status),
        can_decide=can_decide,
        can_withdraw=item.status not in FINAL
        and not decisions
        and (ctx.user_id == b.reported_by or "admin" in ctx.roles),
    )


# --- Constater -----------------------------------------------------------------------


async def report(session: AsyncSession, ctx: RequestContext, body: BreachIn) -> BreachDetail:
    ctx.require_any(*REPORTERS)
    now = clock.now()
    occurred_at = body.occurred_at or now
    if occurred_at.tzinfo is None or occurred_at > now + timedelta(minutes=5):
        raise DomainError("OCCURRED_AT_INVALID", "La date des faits ne peut pas être future.")
    person = await organizations.member_profile(session, ctx.organization_id, body.person_id)
    if person is None or not person.active:
        raise DomainError("PERSON_NOT_MEMBER", "Cette personne n'est pas membre active.")
    org = await organizations.organization_rules(session, ctx.organization_id)
    applicable = {
        r.id: r
        for r in await rulebook.applicable_rules(
            session, calendar.local_date(occurred_at, org.timezone)
        )
    }
    rule = applicable.get(body.rule_id)
    if rule is None:
        raise DomainError(
            "RULE_NOT_APPLICABLE", "Cette règle n'est pas en vigueur à la date des faits."
        )
    policy_id, current = await policy.current(session, ctx.organization_id)
    if body.task_id:
        await work.task_view(session, body.task_id)
        if current.non_cumulative:
            existing = await session.scalar(
                select(func.count()).where(
                    Breach.task_id == body.task_id,
                    Breach.person_id == body.person_id,
                    Breach.status != BreachStatus.DISMISSED,
                )
            )
            if existing:
                raise Conflict(
                    "BREACH_ALREADY_EXISTS", "Un dossier existe déjà pour ce fait (non-cumul)."
                )
    start, today = now, calendar.local_date(now, org.timezone)
    if (
        current.suspend_during_absence
        and person.absent_from
        and person.absent_to
        and person.absent_from <= today <= person.absent_to
    ):  # le délai ne court qu'au retour de la personne
        start = calendar.start_of_day(person.absent_to + timedelta(days=1), org.timezone)
    breach = Breach(
        organization_id=ctx.organization_id,
        person_id=body.person_id,
        task_id=body.task_id,
        rule_id=rule.id,
        rulebook_version_id=rule.version_id,
        policy_version_id=policy_id,
        facts=body.facts.strip(),
        occurred_at=occurred_at,
        reported_by=ctx.user_id,
        justification_due_at=calendar.add_hours(
            start,
            current.justification_hours,
            tz=org.timezone,
            working_days=org.working_days,
            working=current.justification_working_hours,
            holidays=org.holidays,
        ),
    )
    session.add(breach)
    await session.flush()
    await _audit(
        session,
        ctx,
        "reported",
        breach,
        person_id=body.person_id,
        rule=rule.name,
        rulebook_version=rule.version_number,
        task_id=body.task_id,
        due_at=breach.justification_due_at,
    )
    await notifications.notify(
        session,
        org_id=ctx.organization_id,
        recipients=[breach.person_id],
        kind=notifications.Kind.BREACH_REPORTED,
        subject_type="breach",
        subject_id=breach.id,
        actor_id=ctx.user_id,
        data={"title": rule.name, "due": breach.justification_due_at},
    )
    return await get_breach(session, ctx, breach.id)


# --- Se justifier ----------------------------------------------------------------------


async def justify(
    session: AsyncSession, ctx: RequestContext, breach_id: UUID, body: JustificationIn
) -> BreachDetail:
    b = await _breach(session, ctx, breach_id, lock=True)
    if ctx.user_id != b.person_id:
        raise Forbidden("NOT_CONCERNED", "Seule la personne concernée se justifie.")
    votes = await _counts(session, Decision, [b.id])
    if not domain.can_justify(
        domain.effective_status(b.status, b.justification_due_at, clock.now(), votes.get(b.id, 0))
    ):
        raise Conflict("JUSTIFICATION_CLOSED", "Le délai de justification est passé.")
    for file_id in dict.fromkeys(body.file_ids):
        await files.confirmed_file(session, file_id)
    session.add(
        Justification(
            organization_id=ctx.organization_id,
            breach_id=b.id,
            author_id=ctx.user_id,
            text=body.text.strip(),
            file_ids=list(dict.fromkeys(body.file_ids)),
        )
    )
    await session.flush()
    await _audit(session, ctx, "justified", b, files=len(body.file_ids))
    return await get_breach(session, ctx, b.id)


# --- Décider ---------------------------------------------------------------------------


async def decide(
    session: AsyncSession, ctx: RequestContext, breach_id: UUID, body: DecisionIn
) -> BreachDetail:
    b = await _breach(session, ctx, breach_id, lock=True)
    if ctx.user_id == b.person_id:
        raise Forbidden(
            "BREACH_SELF_DECISION_FORBIDDEN",
            "Vous ne pouvez pas décider d'un dossier qui vous concerne.",
        )
    profile = await organizations.member_profile(session, ctx.organization_id, ctx.user_id)
    if profile is None or "decider" not in profile.roles:  # action sensible : rôle relu en base
        raise Forbidden("ROLE_REQUIRED", "Seul un Décideur peut décider.")
    detail = await get_breach(session, ctx, b.id)
    if detail.status in FINAL:
        raise Conflict("BREACH_CLOSED", "Ce dossier est déjà clos.")
    if any(d.decider_id == ctx.user_id for d in detail.decisions):
        raise Conflict("DECISION_ALREADY_CAST", "Vous avez déjà rendu votre décision.")
    if not detail.can_decide:
        raise Conflict("JUSTIFICATION_PENDING", "Le délai de justification n'est pas écoulé.")
    if body.outcome not in detail.allowed_outcomes:
        raise DomainError("OUTCOME_NOT_ALLOWED", "Cette issue n'est pas possible pour ce dossier.")
    reason = body.reason.strip()
    if not reason:
        raise DomainError("REASON_REQUIRED", "Le motif de la décision est obligatoire.")
    amount = detail.rule.amount if body.outcome is Outcome.FINE else None
    session.add(
        Decision(
            organization_id=ctx.organization_id,
            breach_id=b.id,
            decider_id=ctx.user_id,
            outcome=body.outcome,
            amount=amount,
            reason=reason,
        )
    )
    await session.flush()
    rules = _rules(await policy.by_id(session, b.policy_version_id))
    votes = [d.outcome for d in detail.decisions] + [body.outcome]
    status, outcome = domain.resolve(votes, rules)
    if status in FINAL:
        b.status, b.outcome, b.closed_at = status, outcome, clock.now()
        b.amount = amount if outcome is Outcome.FINE else None
        if outcome is Outcome.FINE and b.amount:
            await finance.record_fine(
                session,
                org_id=ctx.organization_id,
                person_id=b.person_id,
                amount=b.amount,
                breach_id=b.id,
                by=ctx.user_id,
                reference=detail.rule.name,
            )
        await notifications.notify(
            session,
            org_id=ctx.organization_id,
            recipients=[b.person_id],
            kind=notifications.Kind.BREACH_DECIDED,
            subject_type="breach",
            subject_id=b.id,
            actor_id=ctx.user_id,
            data={"title": detail.rule.name, "outcome": outcome.value if outcome else None},
        )
    else:
        b.status = BreachStatus.UNDER_REVIEW
    await session.flush()
    await _audit(
        session, ctx, "decided", b, outcome=body.outcome.value, amount=amount, status=b.status.value
    )
    return await get_breach(session, ctx, b.id)


async def withdraw(
    session: AsyncSession, ctx: RequestContext, breach_id: UUID, body: WithdrawIn
) -> BreachDetail:
    b = await _breach(session, ctx, breach_id, lock=True)
    detail = await get_breach(session, ctx, b.id)
    if not detail.can_withdraw:
        raise Forbidden("CANNOT_WITHDRAW", "Ce dossier ne peut plus être retiré.")
    b.status, b.outcome, b.closed_at = BreachStatus.DISMISSED, Outcome.NONE, clock.now()
    b.withdrawn_reason = body.reason.strip()
    await session.flush()
    await _audit(session, ctx, "withdrawn", b, reason=b.withdrawn_reason)
    return await get_breach(session, ctx, b.id)


# --- Suggestions de retard -------------------------------------------------------------


async def suggestions(session: AsyncSession, ctx: RequestContext) -> list[Suggestion]:
    """Tâches en retard au-delà de la tolérance, sans dossier : à constater par une personne."""
    if not ctx.has_any(*REPORTERS):
        return []
    org = await organizations.organization_rules(session, ctx.organization_id)
    current = await policy.peek(session)
    today = calendar.local_date(clock.now(), org.timezone)
    lateness = [
        r for r in await rulebook.applicable_rules(session, today) if r.late_from_days is not None
    ]
    covered = {
        (b.task_id, b.person_id)
        for b in await session.scalars(
            select(Breach).where(
                Breach.task_id.is_not(None), Breach.status != BreachStatus.DISMISSED
            )
        )
    }
    out = []
    for t in await work.list_tasks(session, ctx):
        if not t.is_overdue or (t.id, t.assignee_id) in covered:
            continue
        days = calendar.working_days_late(t.due_date, today, org.working_days, org.holidays)
        if days <= current.grace_days:
            continue
        rule = rulebook.lateness_rule(lateness, days)
        out.append(
            Suggestion(
                task_id=t.id,
                person_id=t.assignee_id,
                due_date=t.due_date,
                days_late=days,
                rule_id=rule.id if rule else None,
            )
        )
    return sorted(out, key=lambda s: -s.days_late)
