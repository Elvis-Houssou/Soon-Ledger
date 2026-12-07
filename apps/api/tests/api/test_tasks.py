"""Tâches, projets, blocages, commentaires et historique, de bout en bout via HTTP."""

from datetime import date, timedelta
from typing import Any

from httpx import AsyncClient

from tests.api.test_auth_flows import (
    client,
    code,
    invite_and_join,
    new_client,
    outbox,
    reset_rate_limits,
    signup,
)

__all__ = ["client", "outbox", "reset_rate_limits"]  # fixtures réutilisées

DUE = (date.today() + timedelta(days=3)).isoformat()


async def team(admin: AsyncClient, outbox: list[dict[str, str]]) -> dict[str, Any]:
    """Une organisation : l'admin, une membre (Awa) et un manager."""
    ctx = await signup(admin)
    org = ctx["org_id"]
    awa, _ = await invite_and_join(admin, org, outbox, ["member"])
    manager, _ = await invite_and_join(admin, org, outbox, ["manager"])
    ids = {
        "admin": ctx["me"]["user_id"],
        "awa": (await awa.get("/api/v1/auth/me")).json()["user_id"],
        "manager": (await manager.get("/api/v1/auth/me")).json()["user_id"],
    }
    return {"org": org, "awa": awa, "manager": manager, "ids": ids, "base": f"/api/v1/orgs/{org}"}


async def test_cycle_de_vie_complet(client: AsyncClient, outbox: list[dict[str, str]]) -> None:
    t = await team(client, outbox)
    awa, manager, base = t["awa"], t["manager"], t["base"]
    try:
        # Une simple membre peut créer et assigner une tâche ; l'assignateur est tracé.
        r = await awa.post(
            f"{base}/tasks",
            json={
                "title": "Envoyer le devis",
                "assignee_id": t["ids"]["awa"],
                "reviewer_id": t["ids"]["manager"],
                "due_date": DUE,
                "priority": "high",
                "criteria": ["Devis signé", " ", "PDF joint"],
            },
        )
        assert r.status_code == 201, r.text
        task = r.json()
        assert task["status"] == "todo"
        assert task["assigned_by"] == t["ids"]["awa"]
        assert task["criteria"] == ["Devis signé", "PDF joint"]
        assert task["is_overdue"] is False
        url = f"{base}/tasks/{task['id']}"

        # Seule l'assignée fait avancer sa tâche.
        r = await client.post(f"{url}/status", json={"status": "in_progress"})
        assert r.status_code == 403
        assert code(r) == "TRANSITION_REFUSED"
        r = await awa.post(f"{url}/status", json={"status": "in_progress"})
        assert r.json()["started_at"] is not None

        # Blocage : motif obligatoire, visible sur la tâche, puis levé.
        r = await awa.post(f"{url}/blocker", json={"reason": "En attente du client"})
        assert r.json()["status"] == "blocked"
        assert r.json()["open_blocker"]["reason"] == "En attente du client"
        r = await awa.post(f"{url}/status", json={"status": "todo"})
        assert code(r) == "USE_BLOCKER"
        r = await awa.post(f"{url}/blocker/lift")
        assert r.json()["status"] == "in_progress"
        assert r.json()["open_blocker"] is None

        # Soumission et revue passent par les preuves.
        r = await awa.post(f"{url}/status", json={"status": "submitted"})
        assert code(r) == "USE_PROOFS"
        r = await awa.post(f"{url}/submit", json={})
        assert r.json()["status"] == "submitted", r.text
        # Personne ne valide son propre travail.
        r = await awa.post(f"{url}/reviews", json={"outcome": "validated"})
        assert r.status_code == 403
        # À corriger : motif obligatoire.
        r = await manager.post(f"{url}/reviews", json={"outcome": "changes_requested"})
        assert code(r) == "REASON_REQUIRED"
        r = await manager.post(
            f"{url}/reviews", json={"outcome": "changes_requested", "reason": "PDF illisible"}
        )
        assert r.json()["status"] == "changes_requested"
        await awa.post(f"{url}/status", json={"status": "in_progress"})
        await awa.post(f"{url}/submit", json={"message": "Corrigé"})
        r = await manager.post(f"{url}/reviews", json={"outcome": "validated"})
        assert r.json()["validated_by"] == t["ids"]["manager"]

        # Une tâche validée est clôturée.
        r = await client.patch(url, json={"title": "Autre"})
        assert code(r) == "TASK_CLOSED"

        kinds = [e["kind"] for e in (await client.get(f"{url}/events")).json()]
        assert kinds[-1] == "created"
        assert kinds.count("status_changed") == 6
        assert {"blocker_raised", "blocker_lifted"} <= set(kinds)
    finally:
        await awa.aclose()
        await manager.aclose()


async def test_reassignation_et_echeance_tracees(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base = t["awa"], t["manager"], t["base"]
    try:
        task = (
            await client.post(
                f"{base}/tasks",
                json={"title": "Relancer", "assignee_id": t["ids"]["awa"], "due_date": DUE},
            )
        ).json()
        url = f"{base}/tasks/{task['id']}"
        # L'assignée ne repousse pas elle-même son échéance.
        r = await awa.patch(url, json={"due_date": "2030-01-01"})
        assert code(r) == "CANNOT_EDIT_TASK"

        r = await manager.patch(
            url, json={"due_date": "2030-01-01", "assignee_id": t["ids"]["manager"]}
        )
        assert r.status_code == 200, r.text
        assert r.json()["assigned_by"] == t["ids"]["manager"]
        events = (await client.get(f"{url}/events")).json()
        assigned = next(e for e in events if e["kind"] == "assigned")
        assert assigned["data"] == {"from": t["ids"]["awa"], "to": t["ids"]["manager"]}
        assert assigned["actor_id"] == t["ids"]["manager"]
        due = next(e for e in events if e["kind"] == "due_date_changed")
        assert due["data"] == {"from": DUE, "to": "2030-01-01"}

        # Annulation : par l'assignateur, motif obligatoire.
        r = await awa.post(f"{url}/status", json={"status": "cancelled", "reason": "Trop long"})
        assert r.status_code == 403  # Awa n'est pas l'assignatrice
        r = await manager.post(f"{url}/status", json={"status": "cancelled"})
        assert code(r) == "REASON_REQUIRED"
        await manager.patch(url, json={"assignee_id": t["ids"]["awa"]})
        await awa.post(f"{url}/blocker", json={"reason": "Attente client"})
        r = await manager.post(f"{url}/status", json={"status": "cancelled", "reason": "Doublon"})
        assert r.json()["cancel_reason"] == "Doublon"
        assert r.json()["open_blocker"] is None  # le blocage est levé avec l'annulation
    finally:
        await awa.aclose()
        await manager.aclose()


async def test_en_retard_commentaires_et_references(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base = t["awa"], t["manager"], t["base"]
    try:
        yesterday = (date.today() - timedelta(days=2)).isoformat()
        r = await client.post(
            f"{base}/tasks",
            json={"title": "Rapport", "assignee_id": t["ids"]["awa"], "due_date": yesterday},
        )
        task = r.json()
        assert task["is_overdue"] is True
        url = f"{base}/tasks/{task['id']}"

        await awa.post(f"{url}/comments", json={"body": "Je m'en occupe @Marc"})
        r = await client.post(f"{url}/comments", json={"body": "Merci"})
        assert r.status_code == 201
        comments = (await client.get(f"{url}/comments")).json()
        assert [c["body"] for c in comments] == ["Je m'en occupe @Marc", "Merci"]
        listed = next(
            x for x in (await client.get(f"{base}/tasks")).json() if x["id"] == task["id"]
        )
        assert listed["comments_count"] == 2

        # Assigner à quelqu'un hors de l'organisation est refusé.
        r = await client.post(
            f"{base}/tasks",
            json={"title": "X", "assignee_id": task["id"], "due_date": DUE},
        )
        assert code(r) == "NOT_A_MEMBER"

        # Projets : pas pour un simple membre ; le responsable est membre d'office.
        r = await awa.post(f"{base}/projects", json={"name": "Site web"})
        assert code(r) == "ROLE_REQUIRED"
        r = await manager.post(
            f"{base}/projects", json={"name": "Site web", "member_ids": [t["ids"]["awa"]]}
        )
        assert r.status_code == 201, r.text
        project = r.json()
        assert set(project["member_ids"]) == {t["ids"]["awa"], t["ids"]["manager"]}
        r = await client.post(f"{base}/work-areas", json={"name": "Commercial"})
        area = r.json()
        r = await client.post(f"{base}/work-areas", json={"name": "Commercial"})
        assert code(r) == "WORK_AREA_EXISTS"
        r = await client.patch(url, json={"project_id": project["id"], "work_area_id": area["id"]})
        assert r.json()["project_id"] == project["id"]
        r = await awa.patch(f"{base}/projects/{project['id']}", json={"status": "done"})
        assert code(r) == "NOT_PROJECT_OWNER"
    finally:
        await awa.aclose()
        await manager.aclose()


async def test_une_autre_organisation_ne_voit_pas_les_taches(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    ctx = await signup(client)
    me = ctx["me"]["user_id"]
    base = f"/api/v1/orgs/{ctx['org_id']}"
    task = (
        await client.post(
            f"{base}/tasks", json={"title": "Secret", "assignee_id": me, "due_date": DUE}
        )
    ).json()
    async with await new_client() as other:
        other_ctx = await signup(other)
        other_base = f"/api/v1/orgs/{other_ctx['org_id']}"
        assert (await other.get(f"{other_base}/tasks")).json() == []
        r = await other.get(f"{other_base}/tasks/{task['id']}")
        assert r.status_code == 404
        r = await other.get(f"{base}/tasks")
        assert r.status_code == 404  # organisation qui n'est pas la sienne
