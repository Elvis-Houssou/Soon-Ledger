"""Cas d'usage du règlement : brouillon, modification, publication (figée), lecture."""

from dataclasses import dataclass
from datetime import date
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import calendar, clock
from soon_ledger.core.errors import Conflict, DomainError, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.organizations import public as organizations
from soon_ledger.modules.rulebook.domain import (
    EMETIS,
    RuleSpec,
    Severity,
    VersionRef,
    VersionStatus,
    applicable,
    publish_problem,
    rules_problem,
)
from soon_ledger.modules.rulebook.models import Rule, RulebookVersion
from soon_ledger.modules.rulebook.schemas import (
    DraftIn,
    DraftUpdate,
    RulebookOut,
    RuleIn,
    RuleOut,
    VersionOut,
)

EDITORS = ("admin", "decider")  # le Décideur propose, l'Admin publie


async def _today(session: AsyncSession, org_id: UUID) -> date:
    tz = await organizations.organization_timezone(session, org_id)
    return calendar.local_date(clock.now(), tz)


async def _versions(session: AsyncSession) -> list[RulebookVersion]:
    return list(
        await session.scalars(select(RulebookVersion).order_by(RulebookVersion.number.desc()))
    )


async def _rules(session: AsyncSession, version_ids: list[UUID]) -> list[Rule]:
    if not version_ids:
        return []
    return list(
        await session.scalars(
            select(Rule).where(Rule.version_id.in_(version_ids)).order_by(Rule.position)
        )
    )


def _ref(v: RulebookVersion) -> VersionRef:
    return VersionRef(v.id, v.number, v.status, v.effective_from)


def _version_out(v: RulebookVersion, rules: list[Rule]) -> VersionOut:
    return VersionOut(
        id=v.id,
        number=v.number,
        status=v.status,
        effective_from=v.effective_from,
        notes=v.notes,
        created_by=v.created_by,
        created_at=v.created_at,
        published_by=v.published_by,
        published_at=v.published_at,
        rules=[
            RuleOut.model_validate(r, from_attributes=True) for r in rules if r.version_id == v.id
        ],
    )


async def overview(session: AsyncSession, ctx: RequestContext) -> RulebookOut:
    versions = await _versions(session)
    rules = await _rules(session, [v.id for v in versions])
    today = await _today(session, ctx.organization_id)
    current = applicable([_ref(v) for v in versions], today)
    published = [v for v in versions if v.status is VersionStatus.PUBLISHED]
    upcoming = [v for v in published if v.effective_from and v.effective_from > today]
    draft = next((v for v in versions if v.status is VersionStatus.DRAFT), None)
    by_id = {v.id: v for v in versions}
    return RulebookOut(
        current=_version_out(by_id[current.id], rules) if current else None,
        upcoming=_version_out(upcoming[0], rules) if upcoming else None,
        draft=_version_out(draft, rules) if draft else None,
        history=[_version_out(v, rules) for v in published],
    )


def _spec(r: RuleIn | Rule) -> RuleSpec:
    return RuleSpec(
        category=r.category.strip(),
        name=r.name.strip(),
        severity=Severity(r.severity),
        description=r.description.strip(),
        amount=r.amount,
        examples=tuple(e.strip() for e in r.examples if e.strip()),
        late_from_days=r.late_from_days,
        late_to_days=r.late_to_days,
    )


def _add_rules(
    session: AsyncSession, org_id: UUID, version_id: UUID, specs: list[RuleSpec]
) -> None:
    for i, s in enumerate(specs):
        session.add(
            Rule(
                organization_id=org_id,
                version_id=version_id,
                position=i,
                category=s.category,
                name=s.name,
                severity=s.severity,
                description=s.description,
                examples=list(s.examples),
                amount=s.amount,
                late_from_days=s.late_from_days,
                late_to_days=s.late_to_days,
            )
        )


async def _draft(session: AsyncSession, version_id: UUID) -> RulebookVersion:
    v = await session.get(RulebookVersion, version_id, with_for_update=True)
    if v is None:
        raise NotFound("RULEBOOK_VERSION_NOT_FOUND", "Version du règlement introuvable.")
    if v.status is not VersionStatus.DRAFT:
        raise Conflict("RULEBOOK_VERSION_FROZEN", "Une version publiée ne se modifie plus.")
    return v


async def create_draft(session: AsyncSession, ctx: RequestContext, body: DraftIn) -> RulebookOut:
    ctx.require_any(*EDITORS)
    versions = await _versions(session)
    if any(v.status is VersionStatus.DRAFT for v in versions):
        raise Conflict("DRAFT_EXISTS", "Un brouillon du règlement est déjà en cours.")
    specs: list[RuleSpec] = []
    if body.source == "emetis":
        specs = list(EMETIS)
    elif body.source == "latest":
        latest = next((v for v in versions if v.status is VersionStatus.PUBLISHED), None)
        specs = [_spec(r) for r in await _rules(session, [latest.id])] if latest else []
    draft = RulebookVersion(
        organization_id=ctx.organization_id,
        number=(max((v.number for v in versions), default=0)) + 1,
        created_by=ctx.user_id,
    )
    session.add(draft)
    await session.flush()
    _add_rules(session, ctx.organization_id, draft.id, specs)
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="rulebook.draft_created",
        object_type="rulebook_version",
        object_id=draft.id,
        after={"number": draft.number, "source": body.source, "rules": len(specs)},
    )
    return await overview(session, ctx)


async def update_draft(
    session: AsyncSession, ctx: RequestContext, version_id: UUID, body: DraftUpdate
) -> RulebookOut:
    ctx.require_any(*EDITORS)
    draft = await _draft(session, version_id)
    specs = [_spec(r) for r in body.rules]
    problem = rules_problem(specs)
    if problem:
        raise DomainError("RULES_INVALID", problem)
    for old in await _rules(session, [draft.id]):
        await session.delete(old)
    await session.flush()
    draft.effective_from, draft.notes = body.effective_from, body.notes.strip()
    _add_rules(session, ctx.organization_id, draft.id, specs)
    await session.flush()
    return await overview(session, ctx)


async def delete_draft(session: AsyncSession, ctx: RequestContext, version_id: UUID) -> None:
    ctx.require_any(*EDITORS)
    draft = await _draft(session, version_id)
    await session.delete(draft)  # ses règles suivent (ON DELETE CASCADE)
    await session.flush()


async def publish(session: AsyncSession, ctx: RequestContext, version_id: UUID) -> RulebookOut:
    ctx.require_any("admin")
    draft = await _draft(session, version_id)
    rules = await _rules(session, [draft.id])
    if not rules:
        raise DomainError("RULES_EMPTY", "Le règlement contient au moins une règle.")
    last = await session.scalar(
        select(func.max(RulebookVersion.effective_from)).where(
            RulebookVersion.status == VersionStatus.PUBLISHED
        )
    )
    problem = publish_problem(
        draft.effective_from, await _today(session, ctx.organization_id), last
    )
    if problem:
        raise DomainError("PUBLISH_INVALID", problem)
    draft.status = VersionStatus.PUBLISHED
    draft.published_by, draft.published_at = ctx.user_id, clock.now()
    await session.flush()
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="rulebook.published",
        object_type="rulebook_version",
        object_id=draft.id,
        after={
            "number": draft.number,
            "effective_from": draft.effective_from.isoformat() if draft.effective_from else None,
            "rules": len(rules),
        },
    )
    return await overview(session, ctx)


# --- Interface pour accountability ----------------------------------------------------


@dataclass(frozen=True)
class RuleRef:
    id: UUID
    version_id: UUID
    version_number: int
    category: str
    name: str
    severity: Severity
    description: str
    amount: int | None
    late_from_days: int | None
    late_to_days: int | None


def _rule_ref(r: Rule, number: int) -> RuleRef:
    return RuleRef(
        r.id,
        r.version_id,
        number,
        r.category,
        r.name,
        r.severity,
        r.description,
        r.amount,
        r.late_from_days,
        r.late_to_days,
    )


async def applicable_rules(session: AsyncSession, on: date) -> list[RuleRef]:
    """Règles de la version en vigueur le jour des faits (vide si aucune version publiée)."""
    versions = await _versions(session)
    ref = applicable([_ref(v) for v in versions], on)
    if ref is None:
        return []
    return [_rule_ref(r, ref.number) for r in await _rules(session, [ref.id])]


async def rules_by_ids(session: AsyncSession, ids: set[UUID]) -> dict[UUID, RuleRef]:
    if not ids:
        return {}
    rows = (
        await session.execute(
            select(Rule, RulebookVersion.number)
            .join(RulebookVersion, Rule.version_id == RulebookVersion.id)
            .where(Rule.id.in_(ids))
        )
    ).all()
    return {r.id: _rule_ref(r, n) for r, n in rows}
