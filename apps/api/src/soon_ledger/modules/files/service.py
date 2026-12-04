"""Dépôt de fichiers : URL signée d'envoi, confirmation vérifiée, URL signée de lecture."""

from collections.abc import Collection
from uuid import UUID

import httpx
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from soon_ledger.core import clock
from soon_ledger.core.config import get_settings
from soon_ledger.core.db import uuid7
from soon_ledger.core.errors import DomainError, NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.files.domain import file_problem, presign
from soon_ledger.modules.files.models import StoredFile


def _url(method: str, key: str, *, expires: int = 300, extra: dict[str, str] | None = None) -> str:
    s = get_settings()
    return presign(
        method,
        endpoint=s.s3_endpoint,
        region=s.s3_region,
        bucket=s.s3_bucket,
        key=key,
        access_key=s.s3_access_key_id,
        secret_key=s.s3_secret_access_key.get_secret_value(),
        now=clock.now(),
        expires=expires,
        extra=extra,
    )


async def start_upload(
    session: AsyncSession, ctx: RequestContext, filename: str, content_type: str, size: int
) -> tuple[StoredFile, str]:
    problem = file_problem(content_type, size)
    if problem:
        raise DomainError("FILE_REJECTED", problem)
    file_id = uuid7()
    stored = StoredFile(
        id=file_id,
        organization_id=ctx.organization_id,
        # Clé préfixée par organisation ; le nom d'origine reste en base, pas dans la clé.
        key=f"orgs/{ctx.organization_id}/files/{file_id}",
        filename=filename.strip()[:255] or "fichier",
        content_type=content_type,
        size=size,
        uploaded_by=ctx.user_id,
    )
    session.add(stored)
    await session.flush()
    return stored, _url("PUT", stored.key)


async def _file(session: AsyncSession, file_id: UUID) -> StoredFile:
    stored = await session.get(StoredFile, file_id)
    if stored is None:
        raise NotFound("FILE_NOT_FOUND", "Fichier introuvable.")
    return stored


async def confirm_upload(session: AsyncSession, ctx: RequestContext, file_id: UUID) -> StoredFile:
    """Vérifie dans le stockage que l'objet existe, au bon type et à la taille annoncée."""
    stored = await _file(session, file_id)
    if stored.uploaded_by != ctx.user_id:
        raise NotFound("FILE_NOT_FOUND", "Fichier introuvable.")
    if stored.confirmed_at is None:
        async with httpx.AsyncClient(timeout=10) as client:
            r = await client.head(_url("HEAD", stored.key))
        size = int(r.headers.get("content-length", "-1"))
        if r.status_code != 200 or size != stored.size or file_problem(stored.content_type, size):
            raise DomainError("FILE_NOT_UPLOADED", "Le fichier n'a pas été reçu correctement.")
        stored.confirmed_at = clock.now()
        await session.flush()
    return stored


async def confirmed_file(session: AsyncSession, file_id: UUID) -> StoredFile:
    stored = await _file(session, file_id)
    if stored.confirmed_at is None:
        raise DomainError("FILE_NOT_UPLOADED", "Le fichier n'a pas été reçu correctement.")
    return stored


async def download_url(session: AsyncSession, file_id: UUID) -> str:
    stored = await confirmed_file(session, file_id)
    name = stored.filename.replace('"', "")
    return _url(
        "GET",
        stored.key,
        extra={
            "response-content-disposition": f'inline; filename="{name}"',
            "response-content-type": stored.content_type,
        },
    )


async def files_by_ids(session: AsyncSession, ids: Collection[UUID]) -> dict[UUID, StoredFile]:
    if not ids:
        return {}
    rows = await session.scalars(select(StoredFile).where(StoredFile.id.in_(ids)))
    return {f.id: f for f in rows}
