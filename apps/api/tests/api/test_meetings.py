"""Réunions : planning réservé aux organisateurs, rappels à toute l'équipe, récapitulatifs."""

from datetime import datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

import pytest
from httpx import AsyncClient

from soon_ledger import jobs
from tests.api.test_auth_flows import client, code, outbox, reset_rate_limits
from tests.api.test_tasks import team

__all__ = ["client", "outbox", "reset_rate_limits"]


async def _reminders(c: AsyncClient, base: str) -> list[dict[str, Any]]:
    items = (await c.get(f"{base}/notifications")).json()["items"]
    return [n for n in items if n["kind"] == "meeting_reminder"]


async def test_reunions_rappels_et_recapitulatifs(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base = t["awa"], t["manager"], t["base"]
    try:
        tz = (await client.get(f"{base}/meetings")).json()["timezone"]
        # Réunion ponctuelle dans 20 min, rappels 30 min et la veille : les deux sont dus.
        start = datetime.now(ZoneInfo(tz)) + timedelta(minutes=20)
        body = {
            "title": "Point hebdo",
            "on_date": start.date().isoformat(),
            "start_time": start.strftime("%H:%M"),
            "reminders": [30, 1440],
            "location": "https://meet.example.org/abc",
        }
        if start.date() != (start - timedelta(minutes=20)).date():
            pytest.skip("la réunion tomberait le lendemain (test lancé juste avant minuit)")

        # Seuls Admin et Manager planifient.
        assert code(await awa.post(f"{base}/meetings", json=body)) == "ROLE_REQUIRED"
        r = await manager.post(f"{base}/meetings", json=body)
        assert r.status_code == 201, r.text
        meeting = r.json()["meetings"][0]
        assert meeting["next_at"]
        assert meeting["reminders"] == [1440, 30]
        bad = body | {"weekdays": [1]}
        assert code(await client.post(f"{base}/meetings", json=bad)) == "MEETING_INVALID"

        # Rappels : toute l'équipe (organisateur compris), une seule fois par rappel.
        await jobs.run("meeting_reminders")
        await jobs.run("meeting_reminders")
        for c in (client, awa, manager):
            assert len(await _reminders(c, base)) == 2
        n = (await _reminders(awa, base))[0]
        assert n["data"]["title"] == "Point hebdo"
        assert n["data"]["time"]

        # Désactivée : plus de rappel affiché comme prochain.
        off = await client.put(f"{base}/meetings/{meeting['id']}", json=body | {"active": False})
        assert off.json()["meetings"][0]["next_at"] is None

        # Récapitulatifs : tout membre en publie ; seuls l'auteur ou un Admin modifient.
        recap = {
            "meeting_id": meeting["id"],
            "title": "Point hebdo du jour",
            "held_on": start.date().isoformat(),
            "summary": "Décisions : catalogue validé.",
            "source": "Google Meet",
            "recording_url": "https://drive.example.org/rec",
        }
        r = await awa.post(f"{base}/meetings/recaps", json=recap)
        assert r.status_code == 201, r.text
        rid = r.json()["recaps"][0]["id"]
        assert code(await manager.put(f"{base}/meetings/recaps/{rid}", json=recap)) == "NOT_AUTHOR"
        assert (
            await client.put(f"{base}/meetings/recaps/{rid}", json=recap | {"title": "Revu"})
        ).status_code == 200
        assert (
            code(
                await awa.post(f"{base}/meetings/recaps", json=recap | {"recording_url": "ftp://x"})
            )
            == "RECAP_INVALID"
        )
        assert (await awa.delete(f"{base}/meetings/recaps/{rid}")).status_code == 204
        assert (await awa.get(f"{base}/meetings")).json()["recaps"] == []
    finally:
        await awa.aclose()
        await manager.aclose()
