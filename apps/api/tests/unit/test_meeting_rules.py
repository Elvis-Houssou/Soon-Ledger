"""Réunions : occurrences à l'heure locale, rappels dus et rattrapés avant le début."""

from datetime import UTC, date, datetime, time

from soon_ledger.modules.meetings.domain import (
    Schedule,
    due_reminders,
    next_occurrence,
    schedule_problem,
)

TZ = "Africa/Porto-Novo"  # UTC+1
WEEKLY = Schedule(weekdays=(1, 4), on_date=None, start=time(10, 0), reminders=(1440, 30))


def test_prochaine_occurrence_a_l_heure_locale() -> None:
    # Mardi 8 déc. 2026, 12 h UTC → prochaine : jeudi 10 déc., 10 h à Cotonou = 9 h UTC.
    assert next_occurrence(WEEKLY, TZ, datetime(2026, 12, 8, 12, tzinfo=UTC)) == datetime(
        2026, 12, 10, 9, tzinfo=UTC
    )


def test_rappels_dus() -> None:
    # Jeudi 10 déc., 8 h 40 UTC : le rappel de la veille et celui de 30 min sont dus.
    due = due_reminders(WEEKLY, TZ, datetime(2026, 12, 10, 8, 40, tzinfo=UTC))
    assert sorted(m for _, m in due) == [30, 1440]
    # 8 h 20 UTC : seul celui de la veille.
    assert [m for _, m in due_reminders(WEEKLY, TZ, datetime(2026, 12, 10, 8, 20, tzinfo=UTC))] == [
        1440
    ]
    # Réunion commencée : plus aucun rappel.
    assert due_reminders(WEEKLY, TZ, datetime(2026, 12, 10, 9, 1, tzinfo=UTC)) == []


def test_reunion_ponctuelle_et_validation() -> None:
    once = Schedule(weekdays=(), on_date=date(2026, 12, 15), start=time(15, 0), reminders=(60,))
    assert schedule_problem(once) is None
    assert next_occurrence(once, TZ, datetime(2026, 12, 16, tzinfo=UTC)) is None
    # Une date unique dans plus d'une semaine a bien une prochaine occurrence.
    assert next_occurrence(once, TZ, datetime(2026, 12, 1, tzinfo=UTC)) == datetime(
        2026, 12, 15, 14, tzinfo=UTC
    )
    assert schedule_problem(Schedule((), None, time(9), ()))
    assert schedule_problem(Schedule((1,), date(2026, 12, 15), time(9), ()))
    assert schedule_problem(Schedule((8,), None, time(9), ()))
    assert schedule_problem(Schedule((1,), None, time(9), (0,)))
