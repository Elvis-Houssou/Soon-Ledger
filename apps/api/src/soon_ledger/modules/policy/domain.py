"""Politique de responsabilisation : modèles prêts à l'emploi et réglages (code pur).

Chaque organisation part d'un modèle puis ajuste ; chaque changement crée une version figée.
"""

from dataclasses import dataclass, replace
from enum import StrEnum


class Template(StrEnum):
    STRICT = "strict"  # Strict — Associés
    BALANCED = "balanced"  # Équilibré (défaut)
    FLEXIBLE = "flexible"  # Souple — Accompagnement
    CUSTOM = "custom"  # Personnalisé


class WarningScope(StrEnum):
    ALL = "all"  # toutes catégories confondues
    CATEGORY = "category"


class WarningWindow(StrEnum):
    CALENDAR_MONTH = "calendar_month"
    DAYS = "days"  # N jours glissants
    MONTHS = "months"  # N mois glissants


class Consequence(StrEnum):
    WARNING = "warning"
    INTERVIEW = "interview"
    IMPROVEMENT_PLAN = "improvement_plan"
    FINE = "fine"  # seulement si le module financier est activé


class Visibility(StrEnum):
    INVOLVED = "involved"  # personne concernée, auteur du constat, décideurs et admins
    TEAM = "team"


@dataclass(frozen=True)
class Policy:
    warning_first: bool
    warning_scope: WarningScope
    warning_window: WarningWindow
    warning_window_length: int  # ignoré pour le mois calendaire
    justification_hours: int
    justification_working_hours: bool
    suspend_during_absence: bool
    grace_days: int  # jours ouvrés de tolérance avant qu'un retard soit suggéré
    deciders_warning: int  # 1 ou 2 ; vaut aussi pour entretien et plan d'amélioration
    deciders_fine: int
    consequences: tuple[Consequence, ...]
    non_cumulative: bool  # un même fait (une tâche) ne fonde qu'un seul manquement
    visibility: Visibility


BALANCED = Policy(
    warning_first=True,
    warning_scope=WarningScope.CATEGORY,
    warning_window=WarningWindow.MONTHS,
    warning_window_length=3,
    justification_hours=48,  # 2 jours ouvrés
    justification_working_hours=True,
    suspend_during_absence=True,
    grace_days=1,
    deciders_warning=1,
    deciders_fine=1,
    consequences=(Consequence.WARNING, Consequence.INTERVIEW, Consequence.IMPROVEMENT_PLAN),
    non_cumulative=True,
    visibility=Visibility.INVOLVED,
)

TEMPLATES: dict[Template, Policy] = {
    Template.BALANCED: BALANCED,
    Template.STRICT: replace(
        BALANCED,
        warning_scope=WarningScope.ALL,
        warning_window=WarningWindow.CALENDAR_MONTH,
        warning_window_length=1,
        justification_hours=24,
        justification_working_hours=False,
        grace_days=0,
        deciders_warning=2,
        deciders_fine=2,
        consequences=(Consequence.WARNING, Consequence.FINE),
    ),
    Template.FLEXIBLE: replace(
        BALANCED,
        warning_window_length=1,
        justification_hours=72,  # 3 jours ouvrés
    ),
    Template.CUSTOM: BALANCED,
}

LIMITS = {
    "warning_window_days": (1, 365),
    "warning_window_months": (1, 24),
    "justification_hours": (1, 720),
    "grace_days": (0, 30),
    "deciders": (1, 2),
}


def policy_problem(p: Policy) -> str | None:
    """Message d'erreur si les réglages sont incohérents, sinon None."""
    if p.warning_window is WarningWindow.DAYS:
        lo, hi = LIMITS["warning_window_days"]
        if not lo <= p.warning_window_length <= hi:
            return f"La durée de l'avertissement va de {lo} à {hi} jours."
    if p.warning_window is WarningWindow.MONTHS:
        lo, hi = LIMITS["warning_window_months"]
        if not lo <= p.warning_window_length <= hi:
            return f"La durée de l'avertissement va de {lo} à {hi} mois."
    lo, hi = LIMITS["justification_hours"]
    if not lo <= p.justification_hours <= hi:
        return f"Le délai de justification va de {lo} à {hi} heures."
    lo, hi = LIMITS["grace_days"]
    if not lo <= p.grace_days <= hi:
        return f"La tolérance de retard va de {lo} à {hi} jours."
    lo, hi = LIMITS["deciders"]
    if not (lo <= p.deciders_warning <= hi and lo <= p.deciders_fine <= hi):
        return "Une décision demande 1 ou 2 décideurs."
    if not p.consequences:
        return "Choisissez au moins une conséquence."
    if p.warning_first and Consequence.WARNING not in p.consequences:
        return "« Avertissement avant amende » exige la conséquence Avertissement."
    return None
