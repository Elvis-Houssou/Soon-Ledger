"""Preuves attendues, dépôt, alternatives, soumission et revue, de bout en bout via HTTP."""

from httpx import AsyncClient

from tests.api.test_auth_flows import client, code, outbox, reset_rate_limits
from tests.api.test_tasks import DUE, team

__all__ = ["client", "outbox", "reset_rate_limits"]  # fixtures réutilisées


async def test_preuves_alternative_et_revue(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base = t["awa"], t["manager"], t["base"]
    try:
        r = await manager.post(
            f"{base}/tasks",
            json={"title": "Démo client", "assignee_id": t["ids"]["awa"], "due_date": DUE},
        )
        url = f"{base}/tasks/{r.json()['id']}"
        groups = [
            {
                "logic": "all",
                "requirements": [
                    {"kind": "link", "label": "Lien de la démo"},
                    {"kind": "file", "label": "Support PDF"},
                ],
            },
            {
                "logic": "any",
                "requirements": [
                    {"kind": "checklist", "label": "Contrôles", "items": ["Son", "Image"]},
                    {"kind": "text", "label": "Compte rendu"},
                ],
            },
            {
                "logic": "all",
                "optional": True,
                "requirements": [{"kind": "text", "label": "Bonus"}],
            },
        ]
        r = await awa.put(f"{url}/proofs", json={"groups": groups})
        assert code(r) == "CANNOT_EDIT_TASK"  # l'assignée ne fixe pas ses propres preuves
        r = await manager.put(f"{url}/proofs", json={"groups": groups})
        assert r.status_code == 200, r.text
        proofs = r.json()
        assert proofs["complete"] is False
        link, pdf = proofs["groups"][0]["requirements"]
        checklist = proofs["groups"][1]["requirements"][0]

        await awa.post(f"{url}/status", json={"status": "in_progress"})
        r = await awa.post(f"{url}/submit", json={})
        assert code(r) == "PROOFS_INCOMPLETE"

        sub = f"{url}/proofs/{link['id']}/submissions"
        assert code(await manager.post(sub, json={"url": "https://x.io"})) == "NOT_ASSIGNEE"
        assert code(await awa.post(sub, json={"url": "ftp://x"})) == "PROOF_INVALID"
        assert (await awa.post(sub, json={"url": "https://demo.emetis.bj"})).status_code == 200
        r = await awa.post(
            f"{url}/proofs/{checklist['id']}/submissions", json={"checked": ["Image", "Son"]}
        )
        assert r.json()["groups"][1]["done"] is True

        # Alternative au PDF : un lien ; l'exigence d'origine reste due tant que non acceptée.
        alt = {"kind": "link", "label": "Google Slides", "justification": "Format partageable"}
        r = await awa.post(f"{url}/proofs/{pdf['id']}/alternatives", json=alt)
        assert r.status_code == 200, r.text
        alt_id = r.json()["groups"][0]["requirements"][2]["id"]
        r = await awa.post(f"{url}/proofs/{alt_id}/submissions", json={"url": "https://s.io"})
        assert code(r) == "REQUIREMENT_NOT_OPEN"
        r = await awa.post(f"{url}/proofs/{alt_id}/decision", json={"accept": True})
        assert code(r) == "CANNOT_DECIDE"
        board = (await manager.get(f"{base}/reviews")).json()
        assert [a["label"] for a in board["alternatives"]] == ["Google Slides"]
        assert board["alternatives"][0]["original_label"] == "Support PDF"
        r = await manager.post(f"{url}/proofs/{alt_id}/decision", json={"accept": False})
        assert code(r) == "REASON_REQUIRED"
        await manager.post(f"{url}/proofs/{alt_id}/decision", json={"accept": True})
        r = await awa.post(f"{url}/proofs/{alt_id}/submissions", json={"url": "https://s.io"})
        assert r.json()["complete"] is True

        r = await manager.put(f"{url}/proofs", json={"groups": groups})
        assert code(r) == "PROOFS_LOCKED"

        r = await awa.post(f"{url}/submit", json={"message": "Tout est prêt"})
        assert r.json()["status"] == "submitted", r.text
        board = (await manager.get(f"{base}/reviews")).json()
        assert board["alternatives"] == []
        [item] = board["to_review"]
        assert (item["version"], item["message"], item["done"], item["total"]) == (
            1,
            "Tout est prêt",
            3,
            3,
        )
        assert (await awa.get(f"{base}/reviews")).json()["to_review"] == []  # pas sa propre revue
        summary = (await client.get(f"{base}/proofs/summary")).json()
        assert summary == [{"task_id": item["task_id"], "done": 3, "total": 3}]
        r = await manager.post(f"{url}/reviews", json={"outcome": "question"})
        assert code(r) == "REASON_REQUIRED"
        r = await manager.post(
            f"{url}/reviews", json={"outcome": "question", "reason": "Version finale ?"}
        )
        assert r.json()["status"] == "submitted"
        r = await manager.post(f"{url}/reviews", json={"outcome": "validated"})
        assert r.json()["status"] == "validated"
        board = (await manager.get(f"{base}/reviews")).json()
        assert board["to_review"] == []
        assert [v["outcome"] for v in board["reviewed"]] == ["validated"]
        assert board["week"]["validated"] == 1
        assert board["week"]["average_hours"] is not None

        proofs = (await client.get(f"{url}/proofs")).json()
        assert [s["version"] for s in proofs["submissions"]] == [1]
        assert proofs["submissions"][0]["message"] == "Tout est prêt"
        assert [v["outcome"] for v in proofs["reviews"]] == ["validated", "question"]
        kinds = [e["kind"] for e in (await client.get(f"{url}/events")).json()]
        assert {"proofs_changed", "proof_added", "alternative_proposed"} <= set(kinds)
        assert "alternative_accepted" in kinds
        assert "review_question" in kinds
    finally:
        await awa.aclose()
        await manager.aclose()
