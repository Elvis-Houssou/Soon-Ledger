"""Interface publique du module work (utilisée par proofs)."""

from soon_ledger.modules.work.domain import TaskPeople, TaskStatus, TaskView, can_edit, can_review
from soon_ledger.modules.work.schemas import TaskOut
from soon_ledger.modules.work.service import (
    change_status,
    get_task,
    list_tasks,
    record_event,
    task_view,
)

__all__ = [
    "TaskOut",
    "TaskPeople",
    "TaskStatus",
    "TaskView",
    "can_edit",
    "can_review",
    "change_status",
    "get_task",
    "list_tasks",
    "record_event",
    "task_view",
]
