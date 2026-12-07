from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel


class AuditEventOut(BaseModel):
    id: UUID
    occurred_at: datetime
    actor_user_id: UUID | None
    actor_name: str | None
    action: str
    object_type: str
    object_id: UUID
    before: dict[str, Any] | None
    after: dict[str, Any] | None


class AuditPageOut(BaseModel):
    items: list[AuditEventOut]
    next_cursor: str | None


class AuditIntegrityOut(BaseModel):
    ok: bool
    count: int
    # Premier événement dont l'empreinte ne correspond plus (None si la chaîne est intègre).
    broken_event_id: UUID | None
