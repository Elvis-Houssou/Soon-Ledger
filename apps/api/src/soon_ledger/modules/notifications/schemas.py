from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel

from soon_ledger.modules.notifications.domain import Kind


class NotificationOut(BaseModel):
    id: UUID
    kind: Kind
    subject_type: str
    subject_id: UUID
    actor_id: UUID | None
    data: dict[str, Any]
    read_at: datetime | None
    created_at: datetime


class NotificationsOut(BaseModel):
    unread: int
    items: list[NotificationOut]
