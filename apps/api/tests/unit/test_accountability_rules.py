"""Règles pures du Sprint 3 : calendrier, politique, règlement, récidive, décisions."""

from dataclasses import replace
from datetime import UTC, date, datetime, timedelta
from uuid import UUID

import pytest

from soon_ledger.core.calendar import add_hours, working_days_late
from soon_ledger.modules.accountability.domain import (
    BreachStatus,
    Outcome,
    PastWarning,
    Rules,
    add_months,
    allowed_outcomes,
    decidable,
    effective_status,
    resolve,
    warning_active,
)
from soon_ledger.modules.policy.domain import TEMPLATES, Consequence, Template, policy_problem
from soon_ledger.modules.rulebook.domain import (
    EMETIS,
    VersionRef,
    VersionStatus,
    applicable,
    lateness_rule,
    publish_problem,
    rules_problem,
)

WEEK = (1, 2, 3, 4, 5)
TZ = "Africa/Porto-Novo"  # UTC+1, sans heure d'été


def utc(*args: int) -> datetime:
    return datetime(*args, tzinfo=UTC)  # type: ignore[misc]


STRICT = Rules(True, "all", "calendar_month", 1, 2, 2, ("warning", "fine"))
BALANCED = Rules(True, "category", "months", 3, 1, 1, ("warning", "interview", "improvement_plan"))


# --- Calendrier ----------------------------------------------------------------------


def test_heures_calendaires() -> None:
    start = utc(2026, 12, 4, 17)  # vendredi
    assert add_hours(start, 24, tz=TZ, working_days=WEEK, working=False) == utc(2026, 12, 5, 17)


def test_heures_ouvrees_sautent_le_week_end() -> None:
    start = utc(2026, 12, 4, 17)  # vendredi 18 h locale
    assert add_hours(start, 24, tz=TZ, working_days=WEEK, working=True) == utc(2026, 12, 7, 17)
    # Constat un samedi : le délai démarre lundi 0 h locale.
    assert add_hours(utc(2026, 12, 5, 10), 48, tz=TZ, working_days=WEEK, working=True) == utc(
        2026, 12, 8, 23
    )


@pytest.mark.parametrize(
    ("today", "late"),
    [
        (date(2026, 12, 4), 0),  # jour de l'échéance
        (date(2026, 12, 5), 0),  # samedi
        (date(2026, 12, 7), 1),  # lundi
        (date(2026, 12, 15), 7),
    ],
)
def test_jours_ouvres_de_retard(today: date, late: int) -> None:
    assert working_days_late(date(2026, 12, 4), today, WEEK) == late


# --- Politique -----------------------------------------------------------------------


def test_les_modeles_sont_coherents() -> None:
    for template, policy in TEMPLATES.items():
        assert policy_problem(policy) is None, template
    strict = TEMPLATES[Template.STRICT]
    assert (strict.deciders_warning, strict.deciders_fine, strict.justification_hours) == (2, 2, 24)
    assert Consequence.FINE in strict.consequences
    assert Consequence.FINE not in TEMPLATES[Template.FLEXIBLE].consequences


def test_reglages_incoherents() -> None:
    base = TEMPLATES[Template.BALANCED]
    assert policy_problem(replace(base, consequences=(Consequence.FINE,))) is not None
    assert policy_problem(replace(base, deciders_fine=3)) is not None
    assert policy_problem(replace(base, warning_window_length=30)) is not None  # 30 mois


# --- Règlement -----------------------------------------------------------------------


def test_version_applicable_selon_la_date_des_faits() -> None:
    v1 = VersionRef(UUID(int=1), 1, VersionStatus.PUBLISHED, date(2026, 11, 1))
    v2 = VersionRef(UUID(int=2), 2, VersionStatus.PUBLISHED, date(2026, 12, 15))
    draft = VersionRef(UUID(int=3), 3, VersionStatus.DRAFT, date(2026, 12, 1))
    versions = [v1, v2, draft]
    assert applicable(versions, date(2026, 10, 31)) is None
    assert applicable(versions, date(2026, 12, 14)) == v1  # changement en cours de mois
    assert applicable(versions, date(2026, 12, 15)) == v2


def test_publication_jamais_retroactive() -> None:
    today = date(2026, 12, 4)
    assert publish_problem(None, today, None) is not None
    assert publish_problem(date(2026, 12, 3), today, None) is not None
    assert publish_problem(date(2026, 12, 10), today, date(2026, 12, 20)) is not None
    assert publish_problem(today, today, date(2026, 11, 1)) is None


def test_bareme_emetis_tranches_continues() -> None:
    assert rules_problem(list(EMETIS)) is None
    amounts = {d: lateness_rule(list(EMETIS), d) for d in (0, 1, 2, 3, 6, 7, 30)}
    assert amounts[0] is None
    assert [amounts[d].amount for d in (1, 2, 3, 6, 7, 30)] == [  # type: ignore[union-attr]
        2_000,
        2_000,
        5_000,
        5_000,
        10_000,
        10_000,
    ]


# --- Manquements ---------------------------------------------------------------------


def test_delai_passe_le_dossier_est_a_examiner() -> None:
    due = utc(2026, 12, 5)
    assert (
        effective_status(BreachStatus.AWAITING, due, due - timedelta(1), 0) is BreachStatus.AWAITING
    )
    assert effective_status(BreachStatus.AWAITING, due, due, 0) is BreachStatus.UNDER_REVIEW
    assert effective_status(BreachStatus.DECIDED, due, due, 0) is BreachStatus.DECIDED
    assert decidable(BreachStatus.AWAITING, justified=True)
    assert not decidable(BreachStatus.AWAITING, justified=False)


def test_un_avertissement_par_mois_calendaire_toutes_categories() -> None:
    w = [PastWarning(utc(2026, 11, 20), "Retard")]
    assert warning_active(w, utc(2026, 11, 29), "Réunion", STRICT, TZ)
    assert not warning_active(w, utc(2026, 12, 1), "Retard", STRICT, TZ)
    # 30 nov. 23 h 30 UTC = 1er déc. 0 h 30 à Porto-Novo : nouveau mois.
    assert not warning_active(w, utc(2026, 11, 30, 23, 30), "Retard", STRICT, TZ)


def test_avertissement_par_categorie_sur_mois_glissants() -> None:
    w = [PastWarning(utc(2026, 9, 30), "Retard")]
    assert warning_active(w, utc(2026, 12, 29), "retard", BALANCED, TZ)
    assert not warning_active(w, utc(2026, 12, 30), "Retard", BALANCED, TZ)
    assert not warning_active(w, utc(2026, 10, 1), "Réunion", BALANCED, TZ)
    days = replace(BALANCED, warning_window="days", warning_window_length=10)
    assert warning_active(w, utc(2026, 10, 9), "Retard", days, TZ)
    assert not warning_active(w, utc(2026, 10, 10), "Retard", days, TZ)


def test_add_months_fin_de_mois() -> None:
    assert add_months(utc(2026, 1, 31), 1) == utc(2026, 2, 28)
    assert add_months(utc(2026, 11, 15), 3) == utc(2027, 2, 15)


def test_avertissement_d_abord() -> None:
    kw = {"finance_enabled": True, "rule_amount": 5_000}
    assert allowed_outcomes(STRICT, active_warning=False, **kw) == [Outcome.NONE, Outcome.WARNING]
    assert allowed_outcomes(STRICT, active_warning=True, **kw) == [
        Outcome.NONE,
        Outcome.WARNING,
        Outcome.FINE,
    ]
    # Sans module financier ou sans montant : jamais d'amende.
    assert Outcome.FINE not in allowed_outcomes(
        STRICT, active_warning=True, finance_enabled=False, rule_amount=5_000
    )
    assert Outcome.FINE not in allowed_outcomes(
        STRICT, active_warning=True, finance_enabled=True, rule_amount=None
    )


def test_double_decision() -> None:
    assert resolve([], STRICT) == (BreachStatus.UNDER_REVIEW, None)
    assert resolve([Outcome.WARNING], STRICT) == (BreachStatus.UNDER_REVIEW, None)
    assert resolve([Outcome.WARNING] * 2, STRICT) == (BreachStatus.DECIDED, Outcome.WARNING)
    assert resolve([Outcome.FINE, Outcome.WARNING], STRICT) == (
        BreachStatus.DISMISSED,
        Outcome.NONE,
    )
    assert resolve([Outcome.NONE], STRICT) == (BreachStatus.DECIDED, Outcome.NONE)
    assert resolve([Outcome.WARNING], BALANCED) == (BreachStatus.DECIDED, Outcome.WARNING)
