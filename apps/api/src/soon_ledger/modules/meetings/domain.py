"""Règles pures des réunions : occurrences dans le fuseau de l'organisation et rappels dus."""

from collections.abc import Iterator
from dataclasses import dataclass
from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo

MAX_REMINDER_MINUTES = 7 * 24 * 60  # au plus une semaine avant


@dataclass(frozen=True)
class Schedule:
    """Hebdomadaire (`weekdays` ISO : 1 = lundi … 7 = dimanche) ou ponctuelle (`on_date`)."""

    weekdays: tuple[int, ...]
    on_date: date | None
    start: time
    reminders: tuple[int, ...]  # minutes avant le début


def schedule_problem(s: Schedule) -> str | None:
    if (s.on_date is None) == (not s.weekdays):
        return "Choisissez des jours de la semaine ou une date unique."
    if any(d not in range(1, 8) for d in s.weekdays):
        return "Jour de la semaine invalide."
    if any(not 0 < m <= MAX_REMINDER_MINUTES for m in s.reminders):
        return "Un rappel doit se situer entre 1 minute et 7 jours avant la réunion."
    return None


def occurrences(s: Schedule, tz: str, start: datetime, end: datetime) -> Iterator[datetime]:
    """Débuts (en UTC) compris dans [start, end[, calculés à l'heure locale de l'organisation."""
    zone = ZoneInfo(tz)
    day = start.astimezone(zone).date() - timedelta(days=1)
    last = end.astimezone(zone).date()
    while day <= last:
        if day == s.on_date or (s.on_date is None and day.isoweekday() in s.weekdays):
            at = datetime.combine(day, s.start, tzinfo=zone).astimezone(UTC)
            if start <= at < end:
                yield at
        day += timedelta(days=1)


def next_occurrence(s: Schedule, tz: str, now: datetime) -> datetime | None:
    # Une semaine suffit aux réunions hebdomadaires ; une date unique peut être lointaine.
    days = 8 if s.on_date is None else max(8, (s.on_date - now.date()).days + 2)
    return next(occurrences(s, tz, now, now + timedelta(days=days)), None)


def due_reminders(s: Schedule, tz: str, now: datetime) -> list[tuple[datetime, int]]:
    """Rappels à envoyer maintenant : leur heure est passée et la réunion n'a pas commencé.

    Un passage manqué (instance endormie) rattrape donc le rappel tant que la réunion n'a pas
    commencé ; la clé de dédoublonnage garantit un seul envoi.
    """
    if not s.reminders:
        return []
    horizon = now + timedelta(minutes=max(s.reminders) + 1)
    return [
        (at, m)
        for at in occurrences(s, tz, now, horizon)
        for m in s.reminders
        if at - timedelta(minutes=m) <= now
    ]
