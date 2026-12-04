"""Principe n°1 : une organisation ne lit ni n'écrit jamais les données d'une autre (ADR 005).

Ces tests passent par le rôle applicatif `soon_app`, exactement comme l'API.
"""

from collections.abc import Callable, Coroutine
from typing import Any
from uuid import UUID

import pytest
from sqlalchemy import text
from sqlalchemy.exc import DBAPIError, ProgrammingError
from sqlalchemy.ext.asyncio import AsyncConnection, AsyncEngine

from soon_ledger.core.db import uuid7

Ctx = Callable[[AsyncConnection, UUID | None, UUID | None], Coroutine[Any, Any, None]]


async def set_ctx(conn: AsyncConnection, org: UUID | None, user: UUID | None) -> None:
    for key, value in (("app.org_id", org), ("app.user_id", user)):
        await conn.execute(
            text("SELECT set_config(:k, :v, true)"), {"k": key, "v": str(value or "")}
        )


async def create_org_with_admin(engine: AsyncEngine, slug: str) -> tuple[UUID, UUID]:
    org_id, user_id = uuid7(), uuid7()
    async with engine.begin() as conn:
        await set_ctx(conn, org_id, user_id)
        await conn.execute(
            text("INSERT INTO user_account (id, email, full_name) VALUES (:id, :e, :n)"),
            {"id": user_id, "e": f"admin@{slug}.test", "n": f"Admin {slug}"},
        )
        await conn.execute(
            text("INSERT INTO organization (id, name, slug) VALUES (:id, :n, :s)"),
            {"id": org_id, "n": slug.title(), "s": slug},
        )
        await conn.execute(
            text(
                "INSERT INTO membership (id, organization_id, user_id, roles) "
                "VALUES (:id, :o, :u, ARRAY['admin','decider']::member_role[])"
            ),
            {"id": uuid7(), "o": org_id, "u": user_id},
        )
    return org_id, user_id


@pytest.fixture(scope="module")
async def two_orgs(app_engine: AsyncEngine) -> dict[str, tuple[UUID, UUID]]:
    suffix = uuid7().hex[-6:]
    return {
        "a": await create_org_with_admin(app_engine, f"emetis-{suffix}"),
        "b": await create_org_with_admin(app_engine, f"autre-{suffix}"),
    }


async def test_sans_contexte_on_ne_voit_aucune_organisation(
    app_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    async with app_engine.begin() as conn:
        count = await conn.scalar(text("SELECT count(*) FROM organization"))
    assert count == 0


async def test_une_organisation_ne_voit_que_ses_donnees(
    app_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    (org_a, user_a), (org_b, _) = two_orgs["a"], two_orgs["b"]
    async with app_engine.begin() as conn:
        await set_ctx(conn, org_a, user_a)
        orgs = (await conn.scalars(text("SELECT id FROM organization"))).all()
        members = (await conn.scalars(text("SELECT organization_id FROM membership"))).all()
        seen_b = await conn.scalar(
            text("SELECT count(*) FROM organization WHERE id = :b"), {"b": org_b}
        )
    assert orgs == [org_a]
    assert set(members) == {org_a}
    assert seen_b == 0


async def test_impossible_d_ecrire_chez_une_autre_organisation(
    app_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    (org_a, user_a), (org_b, _) = two_orgs["a"], two_orgs["b"]
    with pytest.raises(DBAPIError, match="row-level security"):
        async with app_engine.begin() as conn:
            await set_ctx(conn, org_a, user_a)
            await conn.execute(
                text(
                    "INSERT INTO membership (id, organization_id, user_id, roles) "
                    "VALUES (:id, :o, :u, ARRAY['member']::member_role[])"
                ),
                {"id": uuid7(), "o": org_b, "u": user_a},
            )


async def test_mise_a_jour_chez_une_autre_organisation_sans_effet(
    app_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    (org_a, user_a), (org_b, _) = two_orgs["a"], two_orgs["b"]
    async with app_engine.begin() as conn:
        await set_ctx(conn, org_a, user_a)
        result = await conn.execute(
            text("UPDATE organization SET name = 'piratée' WHERE id = :b"), {"b": org_b}
        )
    assert result.rowcount == 0


async def test_suppression_d_organisation_interdite(
    app_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    org_a, user_a = two_orgs["a"]
    with pytest.raises(ProgrammingError, match="permission denied"):
        async with app_engine.begin() as conn:
            await set_ctx(conn, org_a, user_a)
            await conn.execute(text("DELETE FROM organization WHERE id = :a"), {"a": org_a})


async def test_l_audit_est_en_ajout_seul_meme_pour_le_proprietaire(
    app_engine: AsyncEngine, owner_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    org_a, user_a = two_orgs["a"]
    event_id = uuid7()
    async with app_engine.begin() as conn:
        await set_ctx(conn, org_a, user_a)
        await conn.execute(
            text(
                "INSERT INTO audit_event (id, organization_id, actor_user_id, action, "
                "object_type, object_id, hash) "
                "VALUES (:id, :o, :u, 'test', 'organization', :o, 'h')"
            ),
            {"id": event_id, "o": org_a, "u": user_a},
        )
    with pytest.raises(DBAPIError, match="ajout seul"):
        async with owner_engine.begin() as conn:
            await conn.execute(
                text("UPDATE audit_event SET action = 'falsifié' WHERE id = :id"), {"id": event_id}
            )


async def test_une_personne_voit_ses_appartenances_pour_choisir_son_organisation(
    app_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    org_a, user_a = two_orgs["a"]
    async with app_engine.begin() as conn:
        await set_ctx(conn, None, user_a)
        orgs = (await conn.scalars(text("SELECT id FROM organization"))).all()
    assert orgs == [org_a]


async def test_toute_table_d_organisation_est_sous_rls_force(owner_engine: AsyncEngine) -> None:
    """Garde-fou : une nouvelle table métier ne peut pas oublier le RLS."""
    async with owner_engine.connect() as conn:
        rows = (
            await conn.execute(
                text(
                    "SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity "
                    "FROM pg_class c JOIN pg_attribute a ON a.attrelid = c.oid "
                    "WHERE c.relkind = 'r' AND c.relnamespace = 'public'::regnamespace "
                    "AND a.attname = 'organization_id'"
                )
            )
        ).all()
    assert {
        "breach",
        "rule",
        "policy_version",
        "financial_event",
        "finance_month_close",
        "notification",
        "email_outbox",
    } <= {r.relname for r in rows}
    # refresh_token appartient à l'identité (lu avant toute organisation) : organisation active.
    unprotected = [r.relname for r in rows if not (r.relrowsecurity and r.relforcerowsecurity)]
    assert unprotected == ["refresh_token"]


async def test_une_version_publiee_du_reglement_est_figee(
    owner_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    org_a, user_a = two_orgs["a"]
    version_id = uuid7()
    async with owner_engine.begin() as conn:
        await conn.execute(
            text(
                "INSERT INTO rulebook_version (id, organization_id, number, status, created_by) "
                "VALUES (:id, :o, 99, 'published', :u)"
            ),
            {"id": version_id, "o": org_a, "u": user_a},
        )
    for sql in (
        "UPDATE rulebook_version SET notes = 'modifié' WHERE id = :id",
        "INSERT INTO rule (id, organization_id, version_id, position, category, name, severity) "
        "VALUES (:rid, :o, :id, 0, 'Retard', 'Ajout', 'minor')",
    ):
        with pytest.raises(DBAPIError, match="publiée"):
            async with owner_engine.begin() as conn:
                await conn.execute(text(sql), {"id": version_id, "rid": uuid7(), "o": org_a})


async def test_le_journal_financier_est_en_ajout_seul_meme_pour_le_proprietaire(
    owner_engine: AsyncEngine, two_orgs: dict[str, tuple[UUID, UUID]]
) -> None:
    """ADR 006 : une écriture financière ne se modifie ni ne se supprime, même par erreur."""
    org_a, user_a = two_orgs["a"]
    event_id = uuid7()
    async with owner_engine.begin() as conn:
        await conn.execute(
            text(
                "INSERT INTO financial_event (id, organization_id, person_id, kind, amount, month, "
                "idempotency_key) VALUES (:id, :o, :u, 'fine_due', 5000, '2026-12-01', :k)"
            ),
            {"id": event_id, "o": org_a, "u": user_a, "k": f"test:{event_id}"},
        )
    for sql in (
        "UPDATE financial_event SET amount = 0 WHERE id = :id",
        "DELETE FROM financial_event WHERE id = :id",
    ):
        with pytest.raises(DBAPIError, match="ajout seul"):
            async with owner_engine.begin() as conn:
                await conn.execute(text(sql), {"id": event_id})
