import asyncio
import logging
import secrets
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager, suppress

from fastapi import FastAPI, Header, Request, Response
from fastapi.responses import JSONResponse

from soon_ledger import jobs
from soon_ledger.core.config import get_settings
from soon_ledger.core.errors import install_error_handlers
from soon_ledger.modules.accountability.router import router as accountability_router
from soon_ledger.modules.audit.router import router as audit_router
from soon_ledger.modules.files.router import router as files_router
from soon_ledger.modules.finance.router import router as finance_router
from soon_ledger.modules.identity.router import router as auth_router
from soon_ledger.modules.meetings.router import router as meetings_router
from soon_ledger.modules.notifications.router import router as notifications_router
from soon_ledger.modules.organizations.router import router as organizations_router
from soon_ledger.modules.policy.router import router as policy_router
from soon_ledger.modules.proofs.router import router as proofs_router
from soon_ledger.modules.rulebook.router import router as rulebook_router
from soon_ledger.modules.work.router import router as work_router

SAFE_METHODS = frozenset({"GET", "HEAD", "OPTIONS"})
log = logging.getLogger("soon_ledger.outbox")


async def _outbox_loop(seconds: int) -> None:
    """Rappels de réunion et e-mails en attente, tant que l'instance tourne (pas de cron)."""
    while True:
        # Rappels d'abord : leurs e-mails partent dans ce passage ; un échec n'arrête pas l'autre.
        for name in ("meeting_reminders", "send_outbox"):
            try:
                await jobs.run(name)
            except Exception:
                log.exception("boucle %s : échec, nouvel essai au prochain passage", name)
        await asyncio.sleep(seconds)


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    seconds = get_settings().outbox_loop_seconds
    task = asyncio.create_task(_outbox_loop(seconds)) if seconds > 0 else None
    yield
    if task:
        task.cancel()
        with suppress(asyncio.CancelledError):
            await task


def _problem(status: int, code: str) -> JSONResponse:
    return JSONResponse(
        status_code=status,
        media_type="application/problem+json",
        content={"title": code, "status": status, "code": code},
    )


def create_app() -> FastAPI:
    app = FastAPI(
        title="SOON LEDGER API",
        version="0.1.0",
        openapi_url="/api/v1/openapi.json",
        docs_url="/api/v1/docs",
        redoc_url=None,
        lifespan=lifespan,
    )
    install_error_handlers(app)

    @app.middleware("http")
    async def csrf_origin_check(
        request: Request, call_next: Callable[[Request], Awaitable[Response]]
    ) -> Response:
        """Cookies SameSite=Lax + contrôle de l'en-tête Origin sur toute requête qui modifie."""
        origin = request.headers.get("origin")
        if request.method not in SAFE_METHODS and origin is not None:
            own = f"{request.url.scheme}://{request.url.netloc}"
            if origin not in (get_settings().web_origin, own):
                return JSONResponse(
                    status_code=403,
                    media_type="application/problem+json",
                    content={
                        "title": "CSRF_ORIGIN",
                        "status": 403,
                        "code": "CSRF_ORIGIN",
                        "detail": "Origine de la requête non autorisée.",
                    },
                )
        return await call_next(request)

    @app.get("/api/v1/health", tags=["system"])
    async def health() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/api/v1/jobs/{name}", tags=["system"], include_in_schema=False)
    async def run_job(name: str, authorization: str = Header(default="")) -> Response:
        """Lance un traitement planifié depuis un planificateur externe (GitHub Actions)."""
        token = get_settings().jobs_token
        # Sans jeton configuré, la route n'existe pas.
        if token is None or name not in jobs.JOBS:
            return _problem(404, "NOT_FOUND")
        if not secrets.compare_digest(authorization, f"Bearer {token.get_secret_value()}"):
            return _problem(401, "JOB_TOKEN_INVALID")
        return JSONResponse({"job": name, "processed": await jobs.run(name)})

    app.include_router(auth_router)
    app.include_router(organizations_router)
    app.include_router(work_router)
    app.include_router(proofs_router)
    app.include_router(files_router)
    app.include_router(policy_router)
    app.include_router(rulebook_router)
    app.include_router(accountability_router)
    app.include_router(finance_router)
    app.include_router(notifications_router)
    app.include_router(audit_router)
    app.include_router(meetings_router)
    return app


app = create_app()
