from fastapi import FastAPI

from soon_ledger.core.errors import install_error_handlers


def create_app() -> FastAPI:
    app = FastAPI(
        title="SOON LEDGER API",
        version="0.1.0",
        openapi_url="/api/v1/openapi.json",
        docs_url="/api/v1/docs",
        redoc_url=None,
    )
    install_error_handlers(app)

    @app.get("/api/v1/health", tags=["system"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
