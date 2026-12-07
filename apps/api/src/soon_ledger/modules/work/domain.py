"""Règles pures du travail : cycle de vie d'une tâche, retard, droits (sans base ni réseau)."""

from dataclasses import dataclass
from datetime import date
from enum import StrEnum
from uuid import UUID


class TaskStatus(StrEnum):
    TODO = "todo"
    IN_PROGRESS = "in_progress"
    BLOCKED = "blocked"
    SUBMITTED = "submitted"
    CHANGES_REQUESTED = "changes_requested"
    VALIDATED = "validated"
    CANCELLED = "cancelled"


class Priority(StrEnum):
    LOW = "low"
    NORMAL = "normal"
    HIGH = "high"


class ProjectStatus(StrEnum):
    ACTIVE = "active"
    ON_HOLD = "on_hold"
    DONE = "done"


CLOSED = frozenset({TaskStatus.VALIDATED, TaskStatus.CANCELLED})
REVIEWER_ROLES = ("admin", "decider", "manager")


class Actor(StrEnum):
    """Qui a le droit de faire passer la tâche d'un statut à l'autre."""

    ASSIGNEE = "assignee"
    REVIEWER = "reviewer"
    ASSIGNER = "assigner"


# À faire → En cours ⇄ Bloquée → Soumise → (À corriger → En cours …) → Validée ; ↘ Annulée.
# Bloquée ⇄ En cours passe par le signalement / la levée d'un blocage (motif tracé).
TRANSITIONS: dict[tuple[TaskStatus, TaskStatus], Actor] = {
    (TaskStatus.TODO, TaskStatus.IN_PROGRESS): Actor.ASSIGNEE,
    (TaskStatus.IN_PROGRESS, TaskStatus.TODO): Actor.ASSIGNEE,
    (TaskStatus.IN_PROGRESS, TaskStatus.SUBMITTED): Actor.ASSIGNEE,
    (TaskStatus.CHANGES_REQUESTED, TaskStatus.IN_PROGRESS): Actor.ASSIGNEE,
    (TaskStatus.SUBMITTED, TaskStatus.VALIDATED): Actor.REVIEWER,
    (TaskStatus.SUBMITTED, TaskStatus.CHANGES_REQUESTED): Actor.REVIEWER,
    **{(s, TaskStatus.CANCELLED): Actor.ASSIGNER for s in TaskStatus if s not in CLOSED},
}


@dataclass(frozen=True)
class TaskPeople:
    assignee_id: UUID
    assigned_by: UUID
    created_by: UUID
    reviewer_id: UUID | None


@dataclass(frozen=True)
class TaskView:
    id: UUID
    status: TaskStatus
    people: TaskPeople


def is_overdue(due_date: date, status: TaskStatus, today: date) -> bool:
    """« En retard » est un indicateur calculé, jamais un statut."""
    return due_date < today and status not in CLOSED


def can_review(user_id: UUID, roles: frozenset[str], people: TaskPeople) -> bool:
    """Admin et Décideur revoient tout ; Manager : ses tâches créées ou dont il est reviewer.

    Personne ne valide son propre travail.
    """
    if user_id == people.assignee_id:
        return False
    if roles & {"admin", "decider"}:
        return True
    return "manager" in roles and user_id in (people.created_by, people.reviewer_id)


def can_edit(user_id: UUID, roles: frozenset[str], people: TaskPeople) -> bool:
    """Échéance, critères, assignation : l'assignateur, le créateur ou un rôle d'encadrement."""
    return user_id in (people.assigned_by, people.created_by) or bool(roles & set(REVIEWER_ROLES))


def transition_problem(
    current: TaskStatus,
    target: TaskStatus,
    *,
    user_id: UUID,
    roles: frozenset[str],
    people: TaskPeople,
) -> str | None:
    """Message d'erreur si la transition est refusée, sinon None."""
    actor = TRANSITIONS.get((current, target))
    if actor is None:
        return "Ce changement de statut n'est pas possible."
    if actor is Actor.ASSIGNEE and user_id != people.assignee_id:
        return "Seule la personne assignée peut faire avancer sa tâche."
    if actor is Actor.REVIEWER and not can_review(user_id, roles, people):
        return "Vous ne pouvez pas valider cette tâche."
    if actor is Actor.ASSIGNER and user_id != people.assigned_by and "admin" not in roles:
        return "Seule la personne qui a assigné la tâche peut l'annuler."
    return None


def clean_criteria(criteria: list[str]) -> list[str]:
    return [c.strip() for c in criteria if c.strip()]
