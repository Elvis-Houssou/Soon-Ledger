"""Parcours complets, de bout en bout via HTTP, sur une vraie base PostgreSQL."""

from collections.abc import AsyncIterator
from contextlib import aclosing
from typing import Any

import pytest
from httpx import ASGITransport, AsyncClient, Response
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncEngine

from soon_ledger.core.db import uuid7
from soon_ledger.main import app
from soon_ledger.modules.identity import router as auth_router
from soon_ledger.modules.organizations import router as org_router

PASSWORD = "Soon-Ledger-2026"


@pytest.fixture(autouse=True)
def reset_rate_limits() -> None:
    for limiter in (
        auth_router.login_limiter,
        auth_router.signup_limiter,
        auth_router.sensitive_limiter,
        auth_router.mfa_limiter,
    ):
        limiter.reset()


@pytest.fixture
def outbox(monkeypatch: pytest.MonkeyPatch) -> list[dict[str, str]]:
    """Capture les e-mails au lieu de les envoyer."""
    sent: list[dict[str, str]] = []

    async def fake_send(to: str, subject: str, body: str) -> None:
        sent.append({"to": to, "subject": subject, "body": body})

    monkeypatch.setattr(org_router, "send_email", fake_send)
    monkeypatch.setattr(auth_router, "send_email", fake_send)
    return sent


async def new_client() -> AsyncClient:
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://test")


@pytest.fixture
async def client() -> AsyncIterator[AsyncClient]:
    async with await new_client() as c:
        yield c


def unique(prefix: str) -> str:
    return f"{prefix}-{uuid7().hex[-8:]}"


async def signup(c: AsyncClient, **overrides: Any) -> dict[str, Any]:
    slug = unique("org")
    body = {
        "organization_name": "Émetis",
        "organization_slug": slug,
        "timezone": "Africa/Porto-Novo",
        "full_name": "Admin Émetis",
        "email": f"admin@{slug}.com",
        "password": PASSWORD,
        **overrides,
    }
    r = await c.post("/api/v1/auth/signup", json=body)
    assert r.status_code == 201, r.text
    me: dict[str, Any] = (await c.get("/api/v1/auth/me")).json()
    return {"body": body, "me": me, "org_id": me["active_organization_id"]}


def token_from(mail: dict[str, str], marker: str) -> str:
    return mail["body"].split(marker)[1].split()[0]


async def invite_and_join(
    admin: AsyncClient, org_id: str, outbox: list[dict[str, str]], roles: list[str]
) -> tuple[AsyncClient, str]:
    email = f"{unique('membre')}@exemple.com"
    r = await admin.post(
        f"/api/v1/orgs/{org_id}/invitations", json={"email": email, "roles": roles}
    )
    assert r.status_code == 201, r.text
    token = token_from(outbox[-1], "/invitations/")
    member = await new_client()
    preview = (await member.get(f"/api/v1/auth/invitations/{token}")).json()
    assert preview["status"] == "pending"
    assert preview["account_exists"] is False
    r = await member.post(
        f"/api/v1/auth/invitations/{token}/accept",
        json={"full_name": "Membre Test", "password": PASSWORD},
    )
    assert r.status_code == 204, r.text
    return member, email


def code(r: Response) -> str:
    return str(r.json().get("code"))


# --- Inscription et connexion -----------------------------------------------------


async def test_inscription_cree_l_organisation_et_son_admin(client: AsyncClient) -> None:
    ctx = await signup(client)
    [membership] = ctx["me"]["memberships"]
    assert membership["roles"] == ["admin"]
    assert membership["organization_id"] == ctx["org_id"]
    org = (await client.get(f"/api/v1/orgs/{ctx['org_id']}")).json()
    assert org["currency"] == "XOF"
    assert org["finance_enabled"] is False


async def test_identifiant_ou_email_deja_pris(client: AsyncClient) -> None:
    ctx = await signup(client)
    async with await new_client() as other:
        r = await other.post(
            "/api/v1/auth/signup",
            json={**ctx["body"], "email": f"{unique('x')}@exemple.com"},
        )
        assert (r.status_code, code(r)) == (409, "SLUG_TAKEN")
        # « en » est une langue du site (/en/…) : identifiant réservé.
        r = await other.post(
            "/api/v1/auth/signup",
            json={**ctx["body"], "organization_slug": "en", "email": f"{unique('y')}@exemple.com"},
        )
        assert (r.status_code, code(r)) == (409, "SLUG_TAKEN")
        r = await other.post(
            "/api/v1/auth/signup", json={**ctx["body"], "organization_slug": unique("org")}
        )
        assert (r.status_code, code(r)) == (409, "EMAIL_ALREADY_REGISTERED")


async def test_connexion(client: AsyncClient) -> None:
    ctx = await signup(client)
    async with await new_client() as c:
        bad = {"email": ctx["body"]["email"], "password": "Mauvais-mot-2026"}
        r = await c.post("/api/v1/auth/login", json=bad)
        assert (r.status_code, code(r)) == (401, "INVALID_CREDENTIALS")
        r = await c.post("/api/v1/auth/login", json={**bad, "password": PASSWORD})
        assert r.status_code == 204
        assert (await c.get("/api/v1/auth/me")).json()["active_organization_id"] == ctx["org_id"]


async def test_sans_connexion_tout_est_refuse(client: AsyncClient) -> None:
    r = await client.get("/api/v1/auth/me")
    assert (r.status_code, code(r)) == (401, "AUTH_REQUIRED")


# --- Refresh token ---------------------------------------------------------------------


async def test_rotation_et_detection_de_reutilisation(client: AsyncClient) -> None:
    await signup(client)
    stolen = client.cookies.get("sl_refresh")
    assert (await client.post("/api/v1/auth/refresh")).status_code == 204
    assert client.cookies.get("sl_refresh") != stolen
    # Un voleur rejoue l'ancien jeton : refusé, et toute la famille est révoquée.
    async with await new_client() as thief:
        thief.cookies.set("sl_refresh", stolen or "", path="/api/v1/auth")
        r = await thief.post("/api/v1/auth/refresh")
        assert (r.status_code, code(r)) == (401, "REFRESH_INVALID")
    r = await client.post("/api/v1/auth/refresh")
    assert (r.status_code, code(r)) == (401, "REFRESH_INVALID")


async def test_deconnexion(client: AsyncClient) -> None:
    await signup(client)
    old = client.cookies.get("sl_refresh")
    assert (await client.post("/api/v1/auth/logout")).status_code == 204
    client.cookies.set("sl_refresh", old or "", path="/api/v1/auth")
    assert (await client.post("/api/v1/auth/refresh")).status_code == 401


# --- Invitations, rôles, révocation immédiate ---------------------------------------------


async def test_invitation_puis_changement_de_role_immediat(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    ctx = await signup(client)
    org_id = ctx["org_id"]
    member, email = await invite_and_join(client, org_id, outbox, ["member"])
    async with aclosing(member):
        me = (await member.get("/api/v1/auth/me")).json()
        assert me["email"] == email
        assert me["active_organization_id"] == org_id
        # Un Membre ne peut pas inviter.
        r = await member.post(f"/api/v1/orgs/{org_id}/invitations", json={"email": "x@exemple.com"})
        assert (r.status_code, code(r)) == (403, "ROLE_REQUIRED")

        members = (await client.get(f"/api/v1/orgs/{org_id}/members")).json()
        target = next(m for m in members if m["email"] == email)
        r = await client.patch(
            f"/api/v1/orgs/{org_id}/members/{target['membership_id']}",
            json={"roles": ["decider", "member"]},
        )
        assert r.status_code == 204, r.text

        # Le JWT du membre porte l'ancienne version des droits : refusé immédiatement…
        r = await member.get(f"/api/v1/orgs/{org_id}/members")
        assert (r.status_code, code(r)) == (401, "TOKEN_STALE")
        # … puis le renouvellement émet un JWT avec les nouveaux rôles.
        assert (await member.post("/api/v1/auth/refresh")).status_code == 204
        assert (await member.get(f"/api/v1/orgs/{org_id}/members")).status_code == 200
        roles = (await member.get("/api/v1/auth/me")).json()["memberships"][0]["roles"]
        assert roles == ["decider", "member"]

        # Désactivé : plus aucun accès à l'organisation.
        await client.patch(
            f"/api/v1/orgs/{org_id}/members/{target['membership_id']}",
            json={"status": "deactivated"},
        )
        assert (await member.get(f"/api/v1/orgs/{org_id}/members")).status_code == 401


async def test_dernier_admin_protege(client: AsyncClient) -> None:
    ctx = await signup(client)
    org_id = ctx["org_id"]
    mid = ctx["me"]["memberships"][0]["membership_id"]
    r = await client.patch(f"/api/v1/orgs/{org_id}/members/{mid}", json={"roles": ["member"]})
    assert (r.status_code, code(r)) == (409, "LAST_ADMIN")


async def test_invitation_revoquee_ou_mauvaise_adresse(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    ctx = await signup(client)
    org_id = ctx["org_id"]
    r = await client.post(f"/api/v1/orgs/{org_id}/invitations", json={"email": "a@exemple.com"})
    token = token_from(outbox[-1], "/invitations/")
    await client.post(f"/api/v1/orgs/{org_id}/invitations/{r.json()['id']}/revoke")
    async with await new_client() as c:
        r = await c.post(
            f"/api/v1/auth/invitations/{token}/accept",
            json={"full_name": "Ana", "password": PASSWORD},
        )
        assert (r.status_code, code(r)) == (409, "INVITATION_NOT_PENDING")

    # Connecté avec une autre adresse que celle invitée : refusé.
    await client.post(f"/api/v1/orgs/{org_id}/invitations", json={"email": "b@exemple.com"})
    token = token_from(outbox[-1], "/invitations/")
    async with await new_client() as other:
        await signup(other)
        r = await other.post(f"/api/v1/auth/invitations/{token}/accept", json={})
        assert (r.status_code, code(r)) == (403, "INVITATION_EMAIL_MISMATCH")


async def test_une_personne_dans_deux_organisations(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    a = await signup(client)
    async with await new_client() as admin_b:
        b = await signup(admin_b)
        await admin_b.post(
            f"/api/v1/orgs/{b['org_id']}/invitations", json={"email": a["body"]["email"]}
        )
        token = token_from(outbox[-1], "/invitations/")
    # Déjà connectée : elle accepte sans recréer de compte.
    assert (
        await client.post(f"/api/v1/auth/invitations/{token}/accept", json={})
    ).status_code == 204
    me = (await client.get("/api/v1/auth/me")).json()
    assert {m["organization_id"] for m in me["memberships"]} == {a["org_id"], b["org_id"]}
    # Changer d'organisation active ; l'autre organisation n'est pas accessible par son chemin.
    r = await client.post("/api/v1/auth/switch-organization", json={"organization_id": a["org_id"]})
    assert r.status_code == 204
    assert (await client.get(f"/api/v1/orgs/{a['org_id']}")).status_code == 200
    r = await client.get(f"/api/v1/orgs/{b['org_id']}")
    assert (r.status_code, code(r)) == (404, "ORGANIZATION_NOT_FOUND")


# --- Mot de passe oublié, CSRF, audit ---------------------------------------------------------


async def test_mot_de_passe_oublie(client: AsyncClient, outbox: list[dict[str, str]]) -> None:
    ctx = await signup(client)
    email = ctx["body"]["email"]
    async with await new_client() as c:
        assert (
            await c.post("/api/v1/auth/password/forgot", json={"email": "inconnu@exemple.com"})
        ).status_code == 202
        assert outbox == []
        await c.post("/api/v1/auth/password/forgot", json={"email": email})
        token = token_from(outbox[-1], "/reset-password/")
        new_password = "Nouveau-mot-2027"
        r = await c.post(
            "/api/v1/auth/password/reset", json={"token": token, "password": new_password}
        )
        assert r.status_code == 204
        r = await c.post(
            "/api/v1/auth/password/reset", json={"token": token, "password": new_password}
        )
        assert code(r) == "RESET_TOKEN_INVALID"
        r = await c.post("/api/v1/auth/login", json={"email": email, "password": new_password})
        assert r.status_code == 204
    # Toutes les anciennes sessions sont coupées.
    assert (await client.post("/api/v1/auth/refresh")).status_code == 401


async def test_origine_etrangere_refusee(client: AsyncClient) -> None:
    r = await client.post(
        "/api/v1/auth/login",
        json={"email": "a@b.com", "password": "x"},
        headers={"Origin": "https://site-malveillant.test"},
    )
    assert (r.status_code, code(r)) == (403, "CSRF_ORIGIN")


async def test_l_audit_est_chaine(client: AsyncClient, owner_engine: AsyncEngine) -> None:
    ctx = await signup(client)
    async with owner_engine.connect() as conn:
        rows = (
            await conn.execute(
                text(
                    "SELECT action, prev_hash, hash FROM audit_event "
                    "WHERE organization_id = :o ORDER BY occurred_at, id"
                ),
                {"o": ctx["org_id"]},
            )
        ).all()
    assert [r.action for r in rows] == ["organization.created"]
    assert rows[0].prev_hash is None
    assert len(rows[0].hash) == 64


async def test_emails_dans_la_langue_de_l_interface(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    ctx = await signup(client)
    email = ctx["body"]["email"]
    async with await new_client() as c:
        await c.post("/api/v1/auth/password/forgot", json={"email": email})
        assert outbox[-1]["subject"].startswith("Réinitialisation")
        assert "/en/" not in outbox[-1]["body"]
        c.cookies.set("NEXT_LOCALE", "en")
        await c.post("/api/v1/auth/password/forgot", json={"email": email})
        assert outbox[-1]["subject"] == "Reset your SOON LEDGER password"
        assert "/en/reset-password/" in outbox[-1]["body"]
    client.cookies.set("NEXT_LOCALE", "en")
    r = await client.post(
        f"/api/v1/orgs/{ctx['org_id']}/invitations",
        json={"email": f"{unique('en')}@exemple.com", "roles": ["member"]},
    )
    assert r.status_code == 201, r.text
    assert outbox[-1]["subject"] == "Invitation to join Émetis on SOON LEDGER"
    assert "/en/invitations/" in outbox[-1]["body"]
