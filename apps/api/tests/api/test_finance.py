"""Module financier de bout en bout : amende décidée → journal → récupération → clôture."""

from datetime import date
from uuid import uuid4

from httpx import AsyncClient

from tests.api.test_auth_flows import client, code, invite_and_join, outbox, reset_rate_limits
from tests.api.test_tasks import team

__all__ = ["client", "outbox", "reset_rate_limits"]  # fixtures réutilisées


def _month(d: date, delta: int = 0) -> str:
    y, m = divmod(d.year * 12 + d.month - 1 + delta, 12)
    return f"{y}-{m + 1:02d}"


async def test_amende_journal_recuperation_et_cloture(
    client: AsyncClient, outbox: list[dict[str, str]]
) -> None:
    t = await team(client, outbox)
    awa, manager, base, ids = t["awa"], t["manager"], t["base"], t["ids"]
    d1, _ = await invite_and_join(client, t["org"], outbox, ["decider"])
    d2, _ = await invite_and_join(client, t["org"], outbox, ["decider"])
    fin = f"{base}/finance"
    try:
        # Activation : Admin uniquement, mention d'usage acceptée.
        assert code(await awa.get(f"{fin}/events")) == "FINANCE_DISABLED"
        assert code(await client.post(f"{fin}/enable", json={"accept_terms": False})) == (
            "FINANCE_TERMS_REQUIRED"
        )
        assert code(await manager.post(f"{fin}/enable", json={"accept_terms": True})) == (
            "ROLE_REQUIRED"
        )
        r = await client.post(f"{fin}/enable", json={"accept_terms": True})
        assert r.json()["enabled"] is True
        assert r.json()["terms_accepted_at"]
        settings = {"monthly_cap": 50_000, "overflow": "next_month", "fund_share_pct": 50}
        assert code(await d1.put(f"{fin}/settings", json=settings)) == "ROLE_REQUIRED"
        assert (await client.put(f"{fin}/settings", json=settings)).json()["monthly_cap"] == 50_000

        # Règlement Émetis et politique Strict : avertissement d'abord, puis amende.
        draft = (await client.post(f"{base}/rulebook/drafts", json={"source": "emetis"})).json()
        rules = [
            {k: v for k, v in x.items() if k not in ("id", "version_id")}
            for x in draft["draft"]["rules"]
        ]
        vid = draft["draft"]["id"]
        await client.put(
            f"{base}/rulebook/versions/{vid}",
            json={"effective_from": date.today().isoformat(), "rules": rules},
        )
        book = (await client.post(f"{base}/rulebook/versions/{vid}/publish")).json()
        rule = next(x for x in book["current"]["rules"] if x["amount"])
        await client.post(f"{base}/policy", json={"template": "strict"})
        body = {"person_id": ids["awa"], "rule_id": rule["id"], "facts": "Retard."}

        async def case(outcome: str) -> dict[str, object]:
            b = (await manager.post(f"{base}/breaches", json=body)).json()
            url = f"{base}/breaches/{b['id']}"
            await awa.post(f"{url}/justifications", json={"text": "Explication."})
            await d1.post(f"{url}/decisions", json={"outcome": outcome, "reason": "Motif"})
            res: dict[str, object] = (
                await d2.post(f"{url}/decisions", json={"outcome": outcome, "reason": "Motif"})
            ).json()
            return res

        assert (await case("warning"))["outcome"] == "warning"
        fined = await case("fine")
        assert (fined["status"], fined["outcome"], fined["amount"]) == (
            "decided",
            "fine",
            rule["amount"],
        )
        events = (await client.get(f"{fin}/events")).json()
        assert [(e["kind"], e["amount"], e["breach_id"]) for e in events] == [
            ("fine_due", rule["amount"], fined["id"])
        ]
        fine_id = events[0]["id"]
        assert len((await awa.get(f"{fin}/events")).json()) == 1  # ses propres écritures
        assert (await manager.get(f"{fin}/events")).json() == []  # un manager n'a pas de dette

        # Récupération : clé d'idempotence obligatoire, jamais au-delà de la dette.
        pay = {
            "person_id": ids["awa"],
            "kind": "recovery",
            "amount": 2_000,
            "reference": "Virement",
        }
        assert code(await d1.post(f"{fin}/events", json=pay)) == "IDEMPOTENCY_KEY_REQUIRED"
        key = {"Idempotency-Key": str(uuid4())}
        too_much = {**pay, "amount": rule["amount"] + 1}
        r = await d1.post(f"{fin}/events", json=too_much, headers={"Idempotency-Key": str(uuid4())})
        assert code(r) == "RECOVERY_EXCEEDS_DEBT"
        assert code(await manager.post(f"{fin}/events", json=pay, headers=key)) == "ROLE_REQUIRED"
        r = await d1.post(f"{fin}/events", json=pay, headers=key)
        assert r.status_code == 201, r.text
        again = await d1.post(f"{fin}/events", json=pay, headers=key)
        assert (again.status_code, again.json()["id"]) == (200, r.json()["id"])  # pas de doublon

        # Récapitulatif du mois en cours.
        month = (await client.get(f"{fin}/months/{_month(date.today())}")).json()
        line = next(x for x in month["lines"] if x["person_id"] == ids["awa"])
        assert (line["new_fines"], line["recovered"], line["debt_end"]) == (
            rule["amount"],
            2_000,
            rule["amount"] - 2_000,
        )
        assert month["distribution"]["fund"] == 1_000
        assert month["can_close"] is False
        mine = (await awa.get(f"{fin}/months/{_month(date.today())}")).json()
        assert [x["person_id"] for x in mine["lines"]] == [ids["awa"]]
        assert mine["distribution"] is None

        # Annulation motivée d'une sanction, une seule fois ; correction motivée.
        cancel = {"person_id": ids["awa"], "kind": "cancellation", "cancels_id": fine_id}
        h = {"Idempotency-Key": str(uuid4())}
        assert code(await d1.post(f"{fin}/events", json=cancel, headers=h)) == "REASON_REQUIRED"
        r = await d1.post(f"{fin}/events", json={**cancel, "note": "Erreur de règle"}, headers=h)
        assert (r.json()["amount"], r.status_code) == (rule["amount"], 201)
        r = await d1.post(
            f"{fin}/events",
            json={**cancel, "note": "bis"},
            headers={"Idempotency-Key": str(uuid4())},
        )
        assert code(r) == "FINE_ALREADY_CANCELLED"
        events = (await client.get(f"{fin}/events")).json()
        assert next(e for e in events if e["id"] == fine_id)["cancelled"] is True

        # Clôture : seulement un mois terminé, une seule fois.
        r = await client.post(f"{fin}/months/{_month(date.today())}/close")
        assert code(r) == "MONTH_NOT_OVER"
        previous = _month(date.today(), -1)
        r = await d1.post(f"{fin}/months/{previous}/close")
        assert r.json()["closed"] is True, r.text
        assert code(await d1.post(f"{fin}/months/{previous}/close")) == "MONTH_ALREADY_CLOSED"
        assert code(await awa.post(f"{fin}/months/{previous}/close")) == "ROLE_REQUIRED"

        # Reprise de l'historique Notion : une fois par personne, avant toute écriture.
        d1_id = (await d1.get("/api/v1/auth/me")).json()["user_id"]
        opening = {"balances": [{"person_id": d1_id, "debt": 3_000, "pending": 15_000}]}
        assert code(await d1.post(f"{fin}/opening-balances", json=opening)) == "ROLE_REQUIRED"
        r = await client.post(f"{fin}/opening-balances", json=opening)
        assert sorted(e["kind"] for e in r.json()) == ["correction", "fine_due"]
        r = await client.post(f"{fin}/opening-balances", json=opening)
        assert code(r) == "OPENING_ALREADY_SET"

        # Désactivation : le journal est conservé mais masqué.
        await client.post(f"{fin}/disable")
        assert code(await client.get(f"{fin}/events")) == "FINANCE_DISABLED"
    finally:
        for c in (awa, manager, d1, d2):
            await c.aclose()
