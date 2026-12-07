import asyncio

import pytest
from httpx import ASGITransport, AsyncClient
from pydantic import SecretStr

from soon_ledger import main
from soon_ledger.core.config import get_settings
from soon_ledger.main import app


async def test_health() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://t") as client:
        response = await client.get("/api/v1/health")
    assert response.json() == {"status": "ok"}


async def test_job_route_requires_configured_token(monkeypatch: pytest.MonkeyPatch) -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://t") as client:
        # Sans JOBS_TOKEN : la route n'existe pas.
        monkeypatch.setattr(get_settings(), "jobs_token", None)
        assert (await client.post("/api/v1/jobs/deadlines")).status_code == 404

        monkeypatch.setattr(get_settings(), "jobs_token", SecretStr("jeton-de-test"))
        bad = await client.post("/api/v1/jobs/deadlines", headers={"Authorization": "Bearer x"})
        assert bad.status_code == 401
        unknown = await client.post(
            "/api/v1/jobs/inconnu", headers={"Authorization": "Bearer jeton-de-test"}
        )
        assert unknown.status_code == 404
        ok = await client.post(
            "/api/v1/jobs/deadlines", headers={"Authorization": "Bearer jeton-de-test"}
        )
    assert ok.status_code == 200
    assert ok.json()["job"] == "deadlines"


async def test_outbox_loop_survives_failures(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[str] = []

    async def fake_run(name: str) -> int:
        calls.append(name)
        if len(calls) == 1:
            raise RuntimeError("SMTP indisponible")
        if len(calls) == 3:
            raise asyncio.CancelledError
        return 0

    monkeypatch.setattr(main.jobs, "run", fake_run)
    with pytest.raises(asyncio.CancelledError):
        await main._outbox_loop(0)
    assert calls == ["meeting_reminders", "send_outbox", "meeting_reminders"]
