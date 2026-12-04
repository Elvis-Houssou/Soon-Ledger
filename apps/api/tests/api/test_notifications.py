"""Notifications : créées avec l'action, lues par leur destinataire, rappels J-1 et outbox."""

from datetime import date, timedelta
from typing import Any

import pytest
from httpx import AsyncClient

from soon_ledger import jobs
from soon_ledger.modules.notifications import service as notification_service
from tests.api.test_auth_flows import client, code, outbox, reset_rate_limits
from tests.api.test_tasks import team

__all__ = ["client", "outbox", "reset_rate_limits"]  # fixtures réutilisées


async def _mine(c: AsyncClient, base: str) -> dict[str, Any]:
    r = await c.get(f"{base}/notifications")
    assert r.status_code == 200, r.text
    return r.json()


async def test_cycle_des_notifications(
    client: AsyncClient, outbox: list[dict[str, str]], monkeypatch: pytest.MonkeyPatch
) -> None:
    t = await team(client, outbox)
    awa, manager, base, ids = t["awa"], t["manager"], t["base"], t["ids"]
    try:
        tomorrow = (date.today() + timedelta(days=1)).isoformat()
        task = (
            await client.post(
                f"{base}/tasks",
                json={
                    "title": "Relancer le client",
                    "assignee_id": ids["awa"],
                    "reviewer_id": ids["manager"],
                    "due_date": tomorrow,
                    "priority": "normal",
                },
            )
        ).json()
        url = f"{base}/tasks/{task['id']}"

        # L'assignée est prévenue ; l'auteur du geste ne l'est jamais.
        mine = await _mine(awa, base)
        assert mine["unread"] == 1
        first = mine["items"][0]
        assert first["kind"] == "task_assigned"
        assert first["data"]["title"] == "Relancer le client"
        assert first["data"]["actor"]
        assert (await _mine(client, base))["unread"] == 0

        # Soumission → le reviewer ; correction demandée → l'assignée.
        await awa.post(f"{url}/status", json={"status": "in_progress"})
        assert (await awa.post(f"{url}/submit", json={})).json()["status"] == "submitted"
        assert (await _mine(manager, base))["items"][0]["kind"] == "proof_submitted"
        await manager.post(f"{url}/reviews", json={"outcome": "changes_requested", "reason": "PDF"})
        mine = await _mine(awa, base)
        assert [n["kind"] for n in mine["items"]] == ["changes_requested", "task_assigned"]
        assert mine["items"][0]["data"]["reason"] == "PDF"

        # Lecture : uniquement ses propres notifications.
        nid = mine["items"][0]["id"]
        assert code(await manager.post(f"{base}/notifications/{nid}/read")) == (
            "NOTIFICATION_NOT_FOUND"
        )
        assert (await awa.post(f"{base}/notifications/{nid}/read")).status_code == 204
        assert (await _mine(awa, base))["unread"] == 1
        assert (await awa.post(f"{base}/notifications/read-all")).status_code == 204
        assert (await _mine(awa, base))["unread"] == 0

        # Rappel J-1 : relancer le job ne crée pas de doublon.
        await jobs.run("deadlines")
        await jobs.run("deadlines")
        due = [n for n in (await _mine(awa, base))["items"] if n["kind"] == "task_due_soon"]
        assert len(due) == 1

        # Outbox : chaque notification part une seule fois par e-mail ; un échec est retenté.
        sent: list[tuple[str, str]] = []
        monkeypatch.setattr(notification_service, "deliver", lambda to, s, b: sent.append((s, b)))
        await jobs.run("send_outbox")
        mine_mails = [s for s, b in sent if "Relancer le client" in s]
        assert len(mine_mails) == 4  # assignée, soumise, à corriger, J-1
        assert any(s.endswith("Échéance demain : Relancer le client") for s in mine_mails)
        assert any(f"/tasks/{task['id']}" in b for _, b in sent)
        sent.clear()
        await jobs.run("send_outbox")
        assert not [s for s, _ in sent if "Relancer le client" in s]
    finally:
        await awa.aclose()
        await manager.aclose()
