from datetime import date, datetime, time
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.meetings.domain import MAX_REMINDER_MINUTES


class MeetingIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(default="", max_length=4000)
    weekdays: list[int] = Field(default_factory=list, max_length=7)
    on_date: date | None = None
    start_time: time
    duration_minutes: int = Field(default=60, ge=5, le=24 * 60)
    location: str = Field(default="", max_length=500)
    reminders: list[int] = Field(default_factory=list, max_length=3)
    active: bool = True


class MeetingOut(MeetingIn):
    id: UUID
    created_by: UUID
    next_at: datetime | None
    max_reminder_minutes: int = MAX_REMINDER_MINUTES


class RecapIn(BaseModel):
    meeting_id: UUID | None = None
    title: str = Field(min_length=1, max_length=200)
    held_on: date
    summary: str = Field(min_length=1, max_length=50_000)
    source: str = Field(default="", max_length=80)
    recording_url: str = Field(default="", max_length=500)


class RecapOut(RecapIn):
    id: UUID
    created_by: UUID
    created_at: datetime
    updated_at: datetime


class MeetingsOut(BaseModel):
    timezone: str
    meetings: list[MeetingOut]
    recaps: list[RecapOut]
