from datetime import date
from uuid import UUID, uuid4

import pytest

from soon_ledger.modules.work.domain import (
    TaskPeople,
    TaskStatus,
    can_edit,
    can_review,
    clean_criteria,
    is_overdue,
    transition_problem,
)

ASSIGNEE, ASSIGNER, MANAGER, OTHER = uuid4(), uuid4(), uuid4(), uuid4()
PEOPLE = TaskPeople(
    assignee_id=ASSIGNEE, assigned_by=ASSIGNER, created_by=ASSIGNER, reviewer_id=MANAGER
)
TODAY = date(2026, 12, 3)


@pytest.mark.parametrize(
    ("due", "status", "expected"),
    [
        (date(2026, 12, 2), TaskStatus.IN_PROGRESS, True),
        (date(2026, 12, 3), TaskStatus.IN_PROGRESS, False),
        (date(2026, 12, 1), TaskStatus.VALIDATED, False),
        (date(2026, 12, 1), TaskStatus.CANCELLED, False),
        (date(2026, 12, 1), TaskStatus.SUBMITTED, True),
    ],
)
def test_en_retard_est_calcule(due: date, status: TaskStatus, expected: bool) -> None:
    assert is_overdue(due, status, TODAY) is expected


def test_qui_peut_valider() -> None:
    member, manager = frozenset({"member"}), frozenset({"manager"})
    assert can_review(MANAGER, manager, PEOPLE)  # reviewer désigné
    assert not can_review(OTHER, manager, PEOPLE)  # manager sans lien avec la tâche
    assert can_review(OTHER, frozenset({"decider"}), PEOPLE)
    assert not can_review(OTHER, member, PEOPLE)
    # Personne ne valide son propre travail, même Admin.
    assert not can_review(ASSIGNEE, frozenset({"admin"}), PEOPLE)


def test_qui_peut_modifier() -> None:
    assert can_edit(ASSIGNER, frozenset({"member"}), PEOPLE)
    assert not can_edit(ASSIGNEE, frozenset({"member"}), PEOPLE)
    assert can_edit(OTHER, frozenset({"manager"}), PEOPLE)


@pytest.mark.parametrize(
    ("current", "target", "user", "roles", "allowed"),
    [
        (TaskStatus.TODO, TaskStatus.IN_PROGRESS, ASSIGNEE, {"member"}, True),
        (TaskStatus.TODO, TaskStatus.IN_PROGRESS, ASSIGNER, {"admin"}, False),
        (TaskStatus.IN_PROGRESS, TaskStatus.SUBMITTED, ASSIGNEE, {"member"}, True),
        (TaskStatus.TODO, TaskStatus.SUBMITTED, ASSIGNEE, {"member"}, False),
        (TaskStatus.SUBMITTED, TaskStatus.VALIDATED, MANAGER, {"manager"}, True),
        (TaskStatus.SUBMITTED, TaskStatus.VALIDATED, ASSIGNEE, {"admin"}, False),
        (TaskStatus.SUBMITTED, TaskStatus.CHANGES_REQUESTED, MANAGER, {"manager"}, True),
        (TaskStatus.CHANGES_REQUESTED, TaskStatus.IN_PROGRESS, ASSIGNEE, {"member"}, True),
        (TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED, ASSIGNER, {"member"}, True),
        (TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED, ASSIGNEE, {"member"}, False),
        (TaskStatus.IN_PROGRESS, TaskStatus.CANCELLED, OTHER, {"admin"}, True),
        (TaskStatus.VALIDATED, TaskStatus.CANCELLED, ASSIGNER, {"admin"}, False),
        (TaskStatus.VALIDATED, TaskStatus.IN_PROGRESS, ASSIGNEE, {"member"}, False),
    ],
)
def test_transitions(
    current: TaskStatus, target: TaskStatus, user: UUID, roles: set[str], allowed: bool
) -> None:
    problem = transition_problem(
        current, target, user_id=user, roles=frozenset(roles), people=PEOPLE
    )
    assert (problem is None) is allowed


def test_criteres_nettoyes() -> None:
    assert clean_criteria(["  Devis envoyé ", "", "   "]) == ["Devis envoyé"]
