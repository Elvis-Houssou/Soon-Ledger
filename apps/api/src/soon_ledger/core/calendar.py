"""Jours ouvrés et délais dans le fuseau de l'organisation (code pur, sans base)."""

from collections.abc import Collection
from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo


def is_working(day: date, working_days: Collection[int], holidays: Collection[date] = ()) -> bool:
    """`working_days` en ISO 8601 : 1 = lundi … 7 = dimanche ; un jour férié n'est jamais ouvré."""
    return day.isoweekday() in working_days and day not in holidays


def working_days_late(
    due: date, today: date, working_days: Collection[int], holidays: Collection[date] = ()
) -> int:
    """Jours ouvrés écoulés après l'échéance (0 tant qu'elle n'est pas dépassée)."""
    late, day = 0, due + timedelta(days=1)
    while day <= today:
        late += is_working(day, working_days, holidays)
        day += timedelta(days=1)
    return late


def add_hours(
    start: datetime,
    hours: int,
    *,
    tz: str,
    working_days: Collection[int],
    working: bool,
    holidays: Collection[date] = (),
) -> datetime:
    """Échéance à `hours` heures de `start`.

    En heures ouvrées, seules les heures des jours ouvrés comptent (journée entière) :
    vendredi 18 h + 24 h ouvrées = lundi 18 h pour une semaine du lundi au vendredi.
    """
    if not working or not working_days:
        return start + timedelta(hours=hours)
    zone = ZoneInfo(tz)
    current, remaining = start.astimezone(zone), timedelta(hours=hours)
    while True:
        next_day = datetime.combine(current.date() + timedelta(days=1), time(), tzinfo=zone)
        if is_working(current.date(), working_days, holidays):
            span = next_day - current
            if remaining <= span:
                return (current + remaining).astimezone(UTC)
            remaining -= span
        current = next_day


def local_date(moment: datetime, tz: str) -> date:
    return moment.astimezone(ZoneInfo(tz)).date()


def start_of_day(day: date, tz: str) -> datetime:
    return datetime.combine(day, time(), tzinfo=ZoneInfo(tz)).astimezone(UTC)
