from httpx import ASGITransport, AsyncClient

from soon_ledger.main import app


async def test_health() -> None:
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://t") as client:
        response = await client.get("/api/v1/health")
    assert response.json() == {"status": "ok"}
