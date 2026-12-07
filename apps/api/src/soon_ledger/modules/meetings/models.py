"""Réunions récurrentes et récapitulatifs. Sous RLS (une organisation ne voit que les siens)."""

from datetime import date, time
from uuid import UUID

from sqlalchemy import ARRAY, Boolean, Date, ForeignKey, Integer, SmallInteger, String, Text, Time
from sqlalchemy.orm import Mapped, mapped_column

from soon_ledger.core.db import Base, IdMixin, TimestampMixin


class Meeting(IdMixin, TimestampMixin, Base):
    __tablename__ = "meeting"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, server_default="")
    weekdays: Mapped[list[int]] = mapped_column(ARRAY(SmallInteger), server_default="{}")
    on_date: Mapped[date | None] = mapped_column(Date)
    start_time: Mapped[time] = mapped_column(Time)
    duration_minutes: Mapped[int] = mapped_column(Integer, server_default="60")
    location: Mapped[str] = mapped_column(String(500), server_default="")
    reminders: Mapped[list[int]] = mapped_column(ARRAY(Integer), server_default="{}")
    active: Mapped[bool] = mapped_column(Boolean, server_default="true")
    created_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))


class MeetingRecap(IdMixin, TimestampMixin, Base):
    __tablename__ = "meeting_recap"

    organization_id: Mapped[UUID] = mapped_column(ForeignKey("organization.id"), index=True)
    meeting_id: Mapped[UUID | None] = mapped_column(ForeignKey("meeting.id"), index=True)
    title: Mapped[str] = mapped_column(String(200))
    held_on: Mapped[date] = mapped_column(Date)
    summary: Mapped[str] = mapped_column(Text)
    source: Mapped[str] = mapped_column(String(80), server_default="")  # outil d'enregistrement
    recording_url: Mapped[str] = mapped_column(String(500), server_default="")
    created_by: Mapped[UUID] = mapped_column(ForeignKey("user_account.id"))
