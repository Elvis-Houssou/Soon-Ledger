"""Manquements : états, « avertissement d'abord », récidive, décision à 1 ou 2 (code pur).

Constat ≠ décision : rien ici ne sanctionne sans décision humaine enregistrée.
"""

import calendar as cal
from dataclasses import dataclass
from datetime import datetime, timedelta
from enum import StrEnum
from zoneinfo import ZoneInfo


class BreachStatus(StrEnum):
    AWAITING = "awaiting_justification"
    UNDER_REVIEW = "under_review"
    DECIDED = "decided"
    DISMISSED = "dismissed"  # classé : retiré par son auteur ou désaccord entre décideurs


FINAL = frozenset({BreachStatus.DECIDED, BreachStatus.DISMISSED})


class Outcome(StrEnum):
    NONE = "none"  # aucune suite
    WARNING = "warning"
    INTERVIEW = "interview"
    IMPROVEMENT_PLAN = "improvement_plan"
    FINE = "fine"


@dataclass(frozen=True)
class Rules:
    """Les réglages de politique utiles à une décision (copie figée de la version du dossier)."""

    warning_first: bool
    warning_scope: str  # "all" | "category"
    warning_window: str  # "calendar_month" | "days" | "months"
    warning_window_length: int
    deciders_warning: int
    deciders_fine: int
    consequences: tuple[str, ...]


def effective_status(
    stored: BreachStatus, due_at: datetime, now: datetime, votes: int
) -> BreachStatus:
    """Le délai de justification passé, le dossier passe seul à « À examiner » (jamais à décidé)."""
    if stored in FINAL:
        return stored
    if votes or now >= due_at:
        return BreachStatus.UNDER_REVIEW
    return BreachStatus.AWAITING


def can_justify(status: BreachStatus) -> bool:
    return status is BreachStatus.AWAITING


def decidable(status: BreachStatus, justified: bool) -> bool:
    """On décide une fois le délai passé, ou dès qu'une justification est arrivée."""
    return status is BreachStatus.UNDER_REVIEW or (status is BreachStatus.AWAITING and justified)


def add_months(moment: datetime, months: int) -> datetime:
    month0 = moment.month - 1 + months
    year, month = moment.year + month0 // 12, month0 % 12 + 1
    day = min(moment.day, cal.monthrange(year, month)[1])
    return moment.replace(year=year, month=month, day=day)


@dataclass(frozen=True)
class PastWarning:
    decided_at: datetime
    category: str


def warning_active(
    warnings: list[PastWarning], at: datetime, category: str, rules: Rules, tz: str
) -> bool:
    """Un avertissement encore actif au moment des faits ouvre la voie à la sanction."""
    zone = ZoneInfo(tz)
    for w in warnings:
        if w.decided_at > at:
            continue
        if rules.warning_scope == "category" and w.category.lower() != category.lower():
            continue
        if rules.warning_window == "calendar_month":
            a, b = w.decided_at.astimezone(zone), at.astimezone(zone)
            active = (a.year, a.month) == (b.year, b.month)
        elif rules.warning_window == "days":
            active = at - w.decided_at < timedelta(days=rules.warning_window_length)
        else:
            active = at < add_months(w.decided_at, rules.warning_window_length)
        if active:
            return True
    return False


def allowed_outcomes(
    rules: Rules, *, finance_enabled: bool, rule_amount: int | None, active_warning: bool
) -> list[Outcome]:
    """Avertissement d'abord : sans avertissement actif, seuls « Aucune suite » et
    « Avertissement » sont possibles ; l'amende exige le module financier et un montant."""
    if rules.warning_first and not active_warning:
        return [Outcome.NONE, Outcome.WARNING]
    out = [Outcome.NONE]
    for c in rules.consequences:
        if c == Outcome.FINE and not (finance_enabled and rule_amount):
            continue
        out.append(Outcome(c))
    return out


def required_deciders(rules: Rules, outcome: Outcome) -> int:
    if outcome is Outcome.NONE:
        return 1
    return rules.deciders_fine if outcome is Outcome.FINE else rules.deciders_warning


def resolve(votes: list[Outcome], rules: Rules) -> tuple[BreachStatus, Outcome | None]:
    """Décisions concordantes en nombre suffisant → décidé ; désaccord → classé sans suite."""
    if not votes:
        return BreachStatus.UNDER_REVIEW, None
    first = votes[0]
    if any(v is not first for v in votes):
        return BreachStatus.DISMISSED, Outcome.NONE
    if len(votes) >= required_deciders(rules, first):
        return BreachStatus.DECIDED, first
    return BreachStatus.UNDER_REVIEW, None
