"""Règlement, politique et manquements de bout en bout via HTTP."""

from datetime import date, timedelta

from httpx import AsyncClient

from tests.api.test_auth_flows import client, code, invite_and_join, outbox, reset_rate_limits
from tests.api.test_tasks import DUE, team

__all__ = ["client", "outbox", "reset_rate_limits"]  # fixtures réutilisées


async def test_reglement_versionne_et_politique(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base = t["awa"], t["manager"], t["base"]
    try:
        assert (await client.get(f"{base}/rulebook")).json()["current"] is None
        r = await awa.post(f"{base}/rulebook/drafts", json={"source": "emetis"})
        assert code(r) == "ROLE_REQUIRED"
        r = await client.post(f"{base}/rulebook/drafts", json={"source": "emetis"})
        assert r.status_code == 201, r.text
        draft = r.json()["draft"]
        assert len(draft["rules"]) == 14
        r = await client.post(f"{base}/rulebook/drafts", json={"source": "empty"})
        assert code(r) == "DRAFT_EXISTS"
        url = f"{base}/rulebook/versions/{draft['id']}"
        assert code(await client.post(f"{url}/publish")) == "PUBLISH_INVALID"  # sans date d'effet
        rules = [
            {k: v for k, v in x.items() if k not in ("id", "version_id")} for x in draft["rules"]
        ]
        yesterday = (date.today() - timedelta(days=1)).isoformat()
        r = await client.put(url, json={"effective_from": yesterday, "rules": rules})
        assert r.status_code == 200, r.text
        assert code(await client.post(f"{url}/publish")) == "PUBLISH_INVALID"  # rétroactif
        await client.put(url, json={"effective_from": date.today().isoformat(), "rules": rules})
        assert code(await manager.post(f"{url}/publish")) == "ROLE_REQUIRED"
        r = await client.post(f"{url}/publish")
        assert r.status_code == 200, r.text
        book = r.json()
        assert book["current"]["number"] == 1
        assert book["draft"] is None
        r = await client.put(url, json={"rules": rules})
        assert code(r) == "RULEBOOK_VERSION_FROZEN"

        # Politique : le modèle Équilibré par défaut, puis Strict — Associés.
        policy = (await client.get(f"{base}/policy")).json()
        assert policy["current"]["template"] == "balanced"
        assert policy["current"]["version"] == 0
        assert code(await manager.post(f"{base}/policy", json={"template": "strict"})) == (
            "ROLE_REQUIRED"
        )
        bad = {**policy["templates"]["balanced"], "consequences": ["fine"]}
        r = await client.post(f"{base}/policy", json={"template": "custom", "settings": bad})
        assert code(r) == "POLICY_INVALID"
        r = await client.post(f"{base}/policy", json={"template": "strict"})
        assert r.json()["current"]["settings"]["deciders_fine"] == 2
    finally:
        await awa.aclose()
        await manager.aclose()


async def test_manquement_justification_et_double_decision(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base, ids = t["awa"], t["manager"], t["base"], t["ids"]
    d1, _ = await invite_and_join(client, t["org"], outbox, ["decider"])
    d2, _ = await invite_and_join(client, t["org"], outbox, ["decider"])
    try:
        d1_id = (await d1.get("/api/v1/auth/me")).json()["user_id"]
        r = await client.post(f"{base}/rulebook/drafts", json={"source": "emetis"})
        version = r.json()["draft"]
        rules = [
            {k: v for k, v in x.items() if k not in ("id", "version_id")} for x in version["rules"]
        ]
        await client.put(
            f"{base}/rulebook/versions/{version['id']}",
            json={"effective_from": date.today().isoformat(), "rules": rules},
        )
        book = (await client.post(f"{base}/rulebook/versions/{version['id']}/publish")).json()
        late = book["current"]["rules"][0]
        await client.post(f"{base}/policy", json={"template": "strict"})

        body = {"person_id": ids["awa"], "rule_id": late["id"], "facts": "Devis rendu en retard."}
        assert code(await awa.post(f"{base}/breaches", json=body)) == "ROLE_REQUIRED"
        r = await manager.post(f"{base}/breaches", json=body)
        assert r.status_code == 201, r.text
        b = r.json()
        assert b["status"] == "awaiting_justification"
        assert b["rule"]["version_number"] == 1
        assert b["can_withdraw"] is True
        url = f"{base}/breaches/{b['id']}"

        # La personne concernée voit son dossier ; décider avant sa justification est refusé.
        mine = await awa.get(f"{url}")
        assert mine.json()["can_justify"] is True
        assert code(
            await d1.post(f"{url}/decisions", json={"outcome": "warning", "reason": "x"})
        ) == ("JUSTIFICATION_PENDING")
        r = await awa.post(f"{url}/justifications", json={"text": "Client injoignable."})
        assert r.status_code == 200, r.text
        detail = (await d1.get(url)).json()
        assert detail["allowed_outcomes"] == ["none", "warning"]  # avertissement d'abord
        assert detail["can_decide"] is True
        r = await d1.post(f"{url}/decisions", json={"outcome": "fine", "reason": "Récidive"})
        assert code(r) == "OUTCOME_NOT_ALLOWED"
        r = await d1.post(f"{url}/decisions", json={"outcome": "warning", "reason": "Retard avéré"})
        assert r.json()["status"] == "under_review"
        assert r.json()["required_deciders"] == 2
        r = await d1.post(f"{url}/decisions", json={"outcome": "warning", "reason": "bis"})
        assert code(r) == "DECISION_ALREADY_CAST"
        r = await awa.post(f"{url}/justifications", json={"text": "Encore une chose"})
        assert code(r) == "JUSTIFICATION_CLOSED"
        assert (
            code(await manager.post(f"{url}/withdraw", json={"reason": "x"})) == "CANNOT_WITHDRAW"
        )
        r = await d2.post(f"{url}/decisions", json={"outcome": "warning", "reason": "D'accord"})
        assert (r.json()["status"], r.json()["outcome"]) == ("decided", "warning")

        # Deuxième dossier : l'avertissement est actif, mais sans module financier, pas d'amende.
        r = await manager.post(f"{base}/breaches", json=body)
        url2 = f"{base}/breaches/{r.json()['id']}"
        await awa.post(f"{url2}/justifications", json={"text": "Même cause."})
        detail = (await d1.get(url2)).json()
        assert detail["active_warning"] is True
        assert detail["allowed_outcomes"] == ["none", "warning"]
        await d1.post(f"{url2}/decisions", json={"outcome": "warning", "reason": "Répété"})
        assert (await d2.get(url2)).json()["allowed_outcomes"] == ["none", "warning"]
        r = await d2.post(f"{url2}/decisions", json={"outcome": "none", "reason": "Excusable"})
        assert (r.json()["status"], r.json()["outcome"]) == ("dismissed", "none")  # désaccord

        # Personne ne décide de son propre dossier.
        r = await manager.post(
            f"{base}/breaches", json={**body, "person_id": d1_id, "facts": "Absent."}
        )
        own = f"{base}/breaches/{r.json()['id']}"
        await d1.post(f"{own}/justifications", json={"text": "Malade."})
        r = await d1.post(f"{own}/decisions", json={"outcome": "none", "reason": "x"})
        assert code(r) == "BREACH_SELF_DECISION_FORBIDDEN"
        r = await manager.post(f"{own}/withdraw", json={"reason": "Erreur de saisie"})
        assert r.json()["status"] == "dismissed"

        # Non-cumul : un même fait (une tâche) ne fonde qu'un seul dossier.
        task = (
            await manager.post(
                f"{base}/tasks",
                json={"title": "Rapport", "assignee_id": ids["awa"], "due_date": DUE},
            )
        ).json()
        linked = {**body, "task_id": task["id"]}
        assert (await manager.post(f"{base}/breaches", json=linked)).status_code == 201
        assert code(await manager.post(f"{base}/breaches", json=linked)) == "BREACH_ALREADY_EXISTS"

        # Visibilité par défaut : la membre ne voit que ses dossiers, tous la concernent ici.
        assert {x["person_id"] for x in (await awa.get(f"{base}/breaches")).json()} == {ids["awa"]}
        assert len((await client.get(f"{base}/breaches")).json()) == 4
    finally:
        for c in (awa, manager, d1, d2):
            await c.aclose()
