"""Cas d'usage de la politique : lire la version en vigueur, en créer une nouvelle (Admin)."""

from dataclasses import asdict
from typing import Any
from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.core.errors import DomainError, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.audit import public as audit
from soon_ledger.modules.policy.domain import (
    BALANCED,
    TEMPLATES,
    Consequence,
    Policy,
    Template,
    Visibility,
    WarningScope,
    WarningWindow,
    policy_problem,
)
from soon_ledger.modules.policy.models import PolicyVersion
from soon_ledger.modules.policy.schemas import PolicyIn, PolicyOut, PolicyOverview, PolicySettings


def to_policy(settings: dict[str, Any]) -> Policy:
    return Policy(
        **{
            **settings,
            "warning_scope": WarningScope(settings["warning_scope"]),
            "warning_window": WarningWindow(settings["warning_window"]),
            "consequences": tuple(Consequence(c) for c in settings["consequences"]),
            "visibility": Visibility(settings["visibility"]),
        }
    )


def _settings(p: Policy) -> PolicySettings:
    return PolicySettings.model_validate({**asdict(p), "consequences": list(p.consequences)})


def _out(v: PolicyVersion) -> PolicyOut:
    return PolicyOut(
        id=v.id,
        version=v.version,
        template=v.template,
        settings=PolicySettings.model_validate(v.settings),
        effective_from=v.effective_from,
        created_by=v.created_by,
        created_at=v.created_at,
    )


DEFAULT_OUT = PolicyOut(
    id=None,
    version=0,
    template=Template.BALANCED,
    settings=_settings(BALANCED),
    effective_from=None,
    created_by=None,
    created_at=None,
)


async def _versions(session: AsyncSession) -> list[PolicyVersion]:
    return list(await session.scalars(select(PolicyVersion).order_by(PolicyVersion.version.desc())))


async def overview(session: AsyncSession) -> PolicyOverview:
    versions = await _versions(session)
    return PolicyOverview(
        current=_out(versions[0]) if versions else DEFAULT_OUT,
        history=[_out(v) for v in versions],
        templates={t: _settings(p) for t, p in TEMPLATES.items()},
    )


async def _add(
    session: AsyncSession, org_id: UUID, template: Template, policy: Policy, by: UUID | None
) -> PolicyVersion:
    latest = await session.scalar(select(func.max(PolicyVersion.version)))
    version = PolicyVersion(
        organization_id=org_id,
        version=(latest or 0) + 1,
        template=template,
        settings=_settings(policy).model_dump(mode="json"),
        effective_from=clock.now(),
        created_by=by,
    )
    session.add(version)
    await session.flush()
    return version


async def change(session: AsyncSession, ctx: RequestContext, body: PolicyIn) -> PolicyOverview:
    """Nouvelle version, en vigueur immédiatement et sans effet sur les dossiers déjà ouverts."""
    ctx.require_any("admin")
    if body.settings is None:
        policy = TEMPLATES[body.template]
    else:
        policy = to_policy(body.settings.model_dump())
    problem = policy_problem(policy)
    if problem:
        raise DomainError("POLICY_INVALID", problem)
    version = await _add(session, ctx.organization_id, body.template, policy, ctx.user_id)
    await audit.record(
        session,
        organization_id=ctx.organization_id,
        actor_user_id=ctx.user_id,
        action="policy.version_created",
        object_type="policy_version",
        object_id=version.id,
        after={"version": version.version, "template": body.template.value, **version.settings},
    )
    return await overview(session)


async def current(session: AsyncSession, org_id: UUID) -> tuple[UUID, Policy]:
    """Version en vigueur ; la politique par défaut est enregistrée au premier dossier ouvert."""
    version = await session.scalar(
        select(PolicyVersion).order_by(PolicyVersion.version.desc()).limit(1)
    )
    if version is None:
        version = await _add(session, org_id, Template.BALANCED, BALANCED, None)
    return version.id, to_policy(version.settings)


async def by_id(session: AsyncSession, version_id: UUID) -> Policy:
    version = await session.get(PolicyVersion, version_id)
    if version is None:  # impossible : clé étrangère du dossier
        raise NotFound("POLICY_VERSION_NOT_FOUND", "Version de politique introuvable.")
    return to_policy(version.settings)


async def peek(session: AsyncSession) -> Policy:
    """Politique en vigueur, en lecture seule (le modèle par défaut tant que rien n'est réglé)."""
    version = await session.scalar(
        select(PolicyVersion).order_by(PolicyVersion.version.desc()).limit(1)
    )
    return to_policy(version.settings) if version else BALANCED
