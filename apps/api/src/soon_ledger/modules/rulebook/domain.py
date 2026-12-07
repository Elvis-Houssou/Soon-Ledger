"""Règlement : versions figées, règle applicable à une date, barème Émetis (code pur)."""

from collections.abc import Sequence
from dataclasses import dataclass, field
from datetime import date
from enum import StrEnum
from typing import Protocol
from uuid import UUID


class Severity(StrEnum):
    MINOR = "minor"
    MODERATE = "moderate"
    MAJOR = "major"


class VersionStatus(StrEnum):
    DRAFT = "draft"
    PUBLISHED = "published"  # figée : plus aucune modification possible


@dataclass(frozen=True)
class VersionRef:
    id: UUID
    number: int
    status: VersionStatus
    effective_from: date | None


def applicable(versions: list[VersionRef], on: date) -> VersionRef | None:
    """Version en vigueur le jour des faits : la dernière publiée déjà entrée en vigueur."""
    live = [
        v
        for v in versions
        if v.status is VersionStatus.PUBLISHED and v.effective_from and v.effective_from <= on
    ]
    return max(live, key=lambda v: (v.effective_from, v.number), default=None)


def publish_problem(
    effective_from: date | None, today: date, last_published: date | None
) -> str | None:
    """Pas d'effet rétroactif : la date d'effet n'est jamais dans le passé."""
    if effective_from is None:
        return "Indiquez la date d'effet."
    if effective_from < today:
        return "La date d'effet ne peut pas être dans le passé."
    if last_published and effective_from < last_published:
        return "La date d'effet précède celle de la version en vigueur."
    return None


@dataclass(frozen=True)
class RuleSpec:
    category: str
    name: str
    severity: Severity
    description: str
    amount: int | None  # None : avertissement seulement ; sinon montant en unité de la devise
    examples: tuple[str, ...] = field(default_factory=tuple)
    late_from_days: int | None = None  # règle de retard : tranche en jours ouvrés
    late_to_days: int | None = None  # None : sans limite haute


class LateRange(Protocol):
    @property
    def late_from_days(self) -> int | None: ...
    @property
    def late_to_days(self) -> int | None: ...


def lateness_rule[R: LateRange](rules: Sequence[R], days_late: int) -> R | None:
    """Règle de retard qui couvre ce nombre de jours ouvrés (tranches continues)."""
    for r in rules:
        if r.late_from_days is None or days_late < r.late_from_days:
            continue
        if r.late_to_days is None or days_late <= r.late_to_days:
            return r
    return None


def rules_problem(rules: list[RuleSpec]) -> str | None:
    seen: set[tuple[str, str]] = set()
    for r in rules:
        key = (r.category.strip().lower(), r.name.strip().lower())
        if key in seen:
            return f"La règle « {r.name} » apparaît deux fois dans « {r.category} »."
        seen.add(key)
        if r.amount is not None and r.amount <= 0:
            return f"Le montant de « {r.name} » doit être positif."
        if r.late_to_days is not None and (
            r.late_from_days is None or r.late_to_days < r.late_from_days
        ):
            return f"La tranche de retard de « {r.name} » est incohérente."
    return None


# Barème harmonisé du briefing v2 (§3.3 bis), proposé en brouillon : il reste à valider par Émetis.
EMETIS: tuple[RuleSpec, ...] = (
    RuleSpec(
        "Retard",
        "Retard de 1 à 2 jours ouvrés",
        Severity.MINOR,
        "Échéance en vigueur dépassée de 1 à 2 jours ouvrés (fériés et absences déclarées exclus).",
        2_000,
        late_from_days=1,
        late_to_days=2,
    ),
    RuleSpec(
        "Retard",
        "Retard de 3 à 6 jours ouvrés",
        Severity.MODERATE,
        "Échéance en vigueur dépassée de 3 à 6 jours ouvrés.",
        5_000,
        late_from_days=3,
        late_to_days=6,
    ),
    RuleSpec(
        "Retard",
        "Retard de 7 jours ouvrés et plus",
        Severity.MAJOR,
        "Échéance en vigueur dépassée de 7 jours ouvrés ou plus (bascule au 7e jour inclus).",
        10_000,
        late_from_days=7,
    ),
    RuleSpec(
        "Tâche",
        "Tâche ou objectif non réalisé",
        Severity.MAJOR,
        "Tâche ou objectif attribué et accepté, non réalisé sans justificatif accepté.",
        10_000,
    ),
    RuleSpec(
        "Tâche",
        "Abandon de tâche",
        Severity.MAJOR,
        "Tâche importante abandonnée sans prévenir ni justificatif recevable.",
        15_000,
    ),
    RuleSpec(
        "Tâche",
        "Tâche non enregistrée dans l'outil",
        Severity.MODERATE,
        "Tâche commencée sans être enregistrée : la date de création dans l'outil fait foi.",
        5_000,
    ),
    RuleSpec(
        "Livrable",
        "Livrable incomplet ou non conforme",
        Severity.MODERATE,
        "Livrable remis incomplet ou non conforme, mais corrigeable.",
        5_000,
    ),
    RuleSpec(
        "Livrable",
        "Livrable non remis ou inutilisable",
        Severity.MAJOR,
        "Livrable non remis, inutilisable ou demandant une reprise majeure.",
        10_000,
    ),
    RuleSpec(
        "Réunion",
        "Absence non justifiée à une réunion obligatoire",
        Severity.MODERATE,
        "Absence sans justificatif à une réunion obligatoire.",
        5_000,
    ),
    RuleSpec(
        "Réunion",
        "Absence à une réunion stratégique ou 2e absence du mois",
        Severity.MODERATE,
        "Réunion désignée « stratégique » dans la convocation, ou 2e absence non justifiée "
        "dans le même mois.",
        7_500,
    ),
    RuleSpec(
        "Suivi",
        "Compte rendu non remis",
        Severity.MINOR,
        "Compte rendu attendu non transmis.",
        3_000,
    ),
    RuleSpec(
        "Suivi",
        "Défaut de suivi",
        Severity.MINOR,
        "Mise à jour obligatoire d'une tâche non effectuée.",
        2_000,
    ),
    RuleSpec(
        "Suivi",
        "Blocage non signalé",
        Severity.MODERATE,
        "Blocage connu non signalé dans un délai d'un jour ouvré.",
        5_000,
    ),
    RuleSpec(
        "Suivi",
        "Absence totale d'activité hebdomadaire",
        Severity.MAJOR,
        "Aucune tâche du projet entamée de la semaine, constaté à la réunion du samedi, sans "
        "justificatif recevable (hors congé ou absence déclarée).",
        10_000,
    ),
)
