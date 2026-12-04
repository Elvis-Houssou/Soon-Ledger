from uuid import UUID

from fastapi import APIRouter, status
from pydantic import BaseModel, Field

from soon_ledger.core.db import DbSession
from soon_ledger.core.tenancy import OrgContext
from soon_ledger.modules.files import service

router = APIRouter(prefix="/api/v1/orgs/{org_id}/files", tags=["files"])


class UploadIn(BaseModel):
    filename: str = Field(min_length=1, max_length=255)
    content_type: str = Field(max_length=120)
    size: int


class FileOut(BaseModel):
    id: UUID
    filename: str
    content_type: str
    size: int


class UploadOut(FileOut):
    upload_url: str


class DownloadOut(BaseModel):
    url: str


@router.post("", status_code=status.HTTP_201_CREATED)
async def start_upload(body: UploadIn, ctx: OrgContext, session: DbSession) -> UploadOut:
    stored, url = await service.start_upload(
        session, ctx, body.filename, body.content_type, body.size
    )
    return UploadOut.model_validate(
        {**FileOut.model_validate(stored, from_attributes=True).model_dump(), "upload_url": url}
    )


@router.post("/{file_id}/confirm")
async def confirm_upload(file_id: UUID, ctx: OrgContext, session: DbSession) -> FileOut:
    stored = await service.confirm_upload(session, ctx, file_id)
    return FileOut.model_validate(stored, from_attributes=True)


@router.get("/{file_id}/url")
async def download_url(file_id: UUID, ctx: OrgContext, session: DbSession) -> DownloadOut:
    return DownloadOut(url=await service.download_url(session, file_id))
