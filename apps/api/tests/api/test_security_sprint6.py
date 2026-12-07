"""Sprint 6 : double vérification, journal d'audit, paramètres généraux, isolation HTTP."""

import csv
import io
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta

import pytest
from httpx import AsyncClient

from soon_ledger.core import clock
from soon_ledger.core.config import get_settings
from soon_ledger.modules.identity import router as auth_router
from soon_ledger.modules.identity.domain import totp_at, totp_step
from tests.api.test_auth_flows import (
    PASSWORD,
    client,
    code,
    invite_and_join,
    new_client,
    outbox,
    reset_rate_limits,
    signup,
)

__all__ = ["client", "outbox", "reset_rate_limits"]  # fixtures réutilisées


@pytest.fixture
def admin_2fa_required() -> Iterator[None]:
    settings = get_settings()
    settings.require_admin_2fa = True
    yield
    settings.require_admin_2fa = False


class Clock:
    """Horloge réglable : chaque code TOTP n'est accepté qu'une fois par pas de 30 s."""

    def __init__(self) -> None:
        # Dans le passé : les jetons signés refusent une date d'émission future.
        self.at = datetime.now(UTC) - timedelta(minutes=3)

    def tick(self) -> None:
        self.at += timedelta(seconds=30)


@pytest.fixture
def frozen(monkeypatch: pytest.MonkeyPatch) -> Clock:
    c = Clock()
    monkeypatch.setattr(clock, "now", lambda: c.at)
    return c


def current_code(secret: str, at: datetime) -> str:
    return totp_at(secret, totp_step(at))


async def test_double_verification_de_bout_en_bout(
    client: AsyncClient, frozen: Clock, admin_2fa_required: None
) -> None:
    ctx = await signup(client)
    base = f"/api/v1/orgs/{ctx['org_id']}"

    # Admin sans 2FA : l'application l'envoie la configurer, /me le signale.
    r = await client.get(f"{base}/members")
    assert r.status_code == 403
    assert code(r) == "MFA_SETUP_REQUIRED"
    me = (await client.get("/api/v1/auth/me")).json()
    assert me["two_factor_required"] is True
    assert me["two_factor_enabled"] is False

    setup = (await client.post("/api/v1/auth/2fa/setup")).json()
    secret = setup["secret"]
    assert setup["otpauth_uri"].startswith("otpauth://totp/SOON%20LEDGER")
    r = await client.post("/api/v1/auth/2fa/enable", json={"code": "000000"})
    assert code(r) == "MFA_CODE_INVALID"
    r = await client.post("/api/v1/auth/2fa/enable", json={"code": current_code(secret, frozen.at)})
    assert r.status_code == 200, r.text
    recovery = r.json()["recovery_codes"]
    assert len(recovery) == 10
    assert (await client.get(f"{base}/members")).status_code == 200

    # Un Admin ne peut pas retirer sa 2FA.
    frozen.tick()
    r = await client.post(
        "/api/v1/auth/2fa/disable", json={"code": current_code(secret, frozen.at)}
    )
    assert code(r) == "MFA_REQUIRED_FOR_ADMIN"

    # Connexion en deux temps : le mot de passe seul ne donne aucun accès.
    async with await new_client() as other:
        body = {"email": ctx["body"]["email"], "password": PASSWORD}
        r = await other.post("/api/v1/auth/login", json=body)
        assert r.status_code == 202
        assert r.json() == {"mfa_required": True}
        ticket = other.cookies.get("sl_mfa")
        assert ticket
        assert not other.cookies.get("sl_access")
        # Le ticket ne sert jamais de jeton d'accès.
        other.cookies.set("sl_access", ticket, path="/api")
        assert (await other.get("/api/v1/auth/me")).status_code == 401
        other.cookies.delete("sl_access", path="/api")

        frozen.tick()
        good = current_code(secret, frozen.at)
        r = await other.post("/api/v1/auth/2fa/verify", json={"code": good})
        assert r.status_code == 204, r.text
        assert (await other.get(f"{base}/members")).status_code == 200

    # Le même code ne sert qu'une fois ; un code de secours, une seule fois aussi.
    auth_router.mfa_limiter.reset()
    async with await new_client() as third:
        await third.post("/api/v1/auth/login", json=body)
        r = await third.post("/api/v1/auth/2fa/verify", json={"code": good})
        assert code(r) == "MFA_CODE_INVALID"
        r = await third.post("/api/v1/auth/2fa/verify", json={"code": recovery[0].upper()})
        assert r.status_code == 204, r.text
    async with await new_client() as fourth:
        await fourth.post("/api/v1/auth/login", json=body)
        r = await fourth.post("/api/v1/auth/2fa/verify", json={"code": recovery[0]})
        assert code(r) == "MFA_CODE_INVALID"
        status = (await client.get("/api/v1/auth/2fa")).json()
        assert status == {"enabled": True, "required": True, "recovery_codes_left": 9}

    # Sans ticket : refus.
    async with await new_client() as nobody:
        r = await nobody.post("/api/v1/auth/2fa/verify", json={"code": "123456"})
        assert r.status_code == 401


async def test_essais_de_code_limites(client: AsyncClient, frozen: Clock) -> None:
    await signup(client)
    secret = (await client.post("/api/v1/auth/2fa/setup")).json()["secret"]
    await client.post("/api/v1/auth/2fa/enable", json={"code": current_code(secret, frozen.at)})
    auth_router.mfa_limiter.reset()
    for _ in range(5):
        r = await client.post("/api/v1/auth/2fa/recovery-codes", json={"code": "000000"})
        assert code(r) == "MFA_CODE_INVALID"
    r = await client.post("/api/v1/auth/2fa/recovery-codes", json={"code": "000000"})
    assert r.status_code == 429
    auth_router.mfa_limiter.reset()


async def test_2fa_facultative_par_defaut_pour_un_admin(client: AsyncClient, frozen: Clock) -> None:
    ctx = await signup(client)
    base = f"/api/v1/orgs/{ctx['org_id']}"
    # Sans 2FA : accès direct, rien n'est exigé.
    assert (await client.get(f"{base}/members")).status_code == 200
    me = (await client.get("/api/v1/auth/me")).json()
    assert me["two_factor_required"] is False
    assert (await client.get("/api/v1/auth/2fa")).json()["required"] is False

    # Activée par choix, puis retirée : autorisé pour un Admin.
    secret = (await client.post("/api/v1/auth/2fa/setup")).json()["secret"]
    r = await client.post("/api/v1/auth/2fa/enable", json={"code": current_code(secret, frozen.at)})
    assert r.status_code == 200, r.text
    frozen.tick()
    r = await client.post(
        "/api/v1/auth/2fa/disable", json={"code": current_code(secret, frozen.at)}
    )
    assert r.status_code == 204, r.text
    assert (await client.get("/api/v1/auth/me")).json()["two_factor_enabled"] is False


async def test_un_membre_peut_activer_puis_retirer_sa_2fa(
    client: AsyncClient, outbox: list[dict[str, str]], frozen: Clock, admin_2fa_required: None
) -> None:
    get_settings().require_admin_2fa = False
    ctx = await signup(client)
    member, _ = await invite_and_join(client, ctx["org_id"], outbox, ["member"])
    get_settings().require_admin_2fa = True
    try:
        # Un membre n'est pas obligé : il travaille sans 2FA.
        assert (await member.get(f"/api/v1/orgs/{ctx['org_id']}/members")).status_code == 200
        secret = (await member.post("/api/v1/auth/2fa/setup")).json()["secret"]
        r = await member.post(
            "/api/v1/auth/2fa/enable", json={"code": current_code(secret, frozen.at)}
        )
        assert r.status_code == 200
        frozen.tick()
        r = await member.post(
            "/api/v1/auth/2fa/disable", json={"code": current_code(secret, frozen.at)}
        )
        assert r.status_code == 204, r.text
        assert (await member.get("/api/v1/auth/2fa")).json()["enabled"] is False
    finally:
        await member.aclose()


async def test_journal_d_audit(client: AsyncClient, outbox: list[dict[str, str]]) -> None:
    ctx = await signup(client)
    base = f"/api/v1/orgs/{ctx['org_id']}"
    member, _ = await invite_and_join(client, ctx["org_id"], outbox, ["member"])
    try:
        r = await client.patch(base, json={"name": "Émetis SARL", "holidays": ["2026-12-25"]})
        assert r.status_code == 200, r.text
        assert r.json()["holidays"] == ["2026-12-25"]

        page = (await client.get(f"{base}/audit")).json()
        actions = [e["action"] for e in page["items"]]
        assert actions[0] == "organization.updated"
        assert {"invitation.created", "invitation.accepted", "organization.created"} <= set(actions)
        top = page["items"][0]
        assert top["actor_name"] == "Admin Émetis"
        assert top["before"]["holidays"] == []
        assert top["after"]["holidays"] == ["2026-12-25"]

        only = (await client.get(f"{base}/audit", params={"category": "invitation"})).json()
        assert {e["action"] for e in only["items"]} == {"invitation.created", "invitation.accepted"}

        # Un membre ne voit que ses propres actions.
        mine = (await member.get(f"{base}/audit")).json()["items"]
        me = (await member.get("/api/v1/auth/me")).json()["user_id"]
        assert mine
        assert all(e["actor_user_id"] == me for e in mine)
        assert (await member.get(f"{base}/audit/integrity")).status_code == 403

        assert (await client.get(f"{base}/audit/integrity")).json()["ok"] is True

        r = await client.get(f"{base}/audit/export.csv")
        assert r.headers["content-type"].startswith("text/csv")
        rows = list(csv.reader(io.StringIO(r.text.lstrip("\ufeff"))))
        assert rows[0][:3] == ["occurred_at", "actor", "action"]
        assert rows[1][2] == "organization.updated"
        assert rows[1][1] == "Admin Émetis"
    finally:
        await member.aclose()


async def test_pagination_du_journal(client: AsyncClient) -> None:
    ctx = await signup(client)
    base = f"/api/v1/orgs/{ctx['org_id']}"
    for i in range(55):
        await client.patch(base, json={"name": f"Organisation {i}"})
    first = (await client.get(f"{base}/audit")).json()
    assert len(first["items"]) == 50
    assert first["next_cursor"]
    second = (await client.get(f"{base}/audit", params={"cursor": first["next_cursor"]})).json()
    assert len(second["items"]) == 6
    assert second["next_cursor"] is None
    ids = [e["id"] for e in first["items"] + second["items"]]
    assert len(set(ids)) == 56
    r = await client.get(f"{base}/audit", params={"cursor": "n'importe quoi"})
    assert code(r) == "CURSOR_INVALID"


async def test_parametres_generaux(client: AsyncClient, outbox: list[dict[str, str]]) -> None:
    ctx = await signup(client)
    base = f"/api/v1/orgs/{ctx['org_id']}"
    member, _ = await invite_and_join(client, ctx["org_id"], outbox, ["manager"])
    try:
        assert (await member.patch(base, json={"name": "Piratée"})).status_code == 403
        r = await client.patch(base, json={"timezone": "Mars/Olympus"})
        assert r.status_code == 422
        r = await client.patch(base, json={"working_days": [6, 1, 2, 2]})
        assert r.json()["working_days"] == [1, 2, 6]
        r = await client.patch(base, json={"currency": "EUR", "timezone": "Europe/Paris"})
        org = r.json()
        assert (org["currency"], org["timezone"]) == ("EUR", "Europe/Paris")
    finally:
        await member.aclose()


async def test_une_organisation_n_accede_jamais_a_une_autre(client: AsyncClient) -> None:
    """Isolation vue de l'API : chaque route d'une autre organisation répond 404."""
    mine = await signup(client)
    async with await new_client() as stranger:
        theirs = await signup(stranger)
        other = f"/api/v1/orgs/{theirs['org_id']}"
        for method, path in [
            ("GET", ""),
            ("PATCH", ""),
            ("GET", "/members"),
            ("GET", "/audit"),
            ("GET", "/audit/export.csv"),
            ("GET", "/audit/integrity"),
            ("GET", "/tasks"),
            ("GET", "/breaches"),
            ("GET", "/notifications"),
            ("GET", "/rulebook"),
        ]:
            r = await client.request(
                method, f"{other}{path}", json={} if method == "PATCH" else None
            )
            assert r.status_code == 404, (method, path, r.status_code)
        # Et la sienne reste accessible.
        assert (await client.get(f"/api/v1/orgs/{mine['org_id']}/audit")).status_code == 200
