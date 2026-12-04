from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, Field

from soon_ledger.modules.policy.domain import (
    Consequence,
    Template,
    Visibility,
    WarningScope,
    WarningWindow,
)


class PolicySettings(BaseModel):
    warning_first: bool
    warning_scope: WarningScope
    warning_window: WarningWindow
    warning_window_length: int = Field(ge=1, le=365)
    justification_hours: int = Field(ge=1, le=720)
    justification_working_hours: bool
    suspend_during_absence: bool
    grace_days: int = Field(ge=0, le=30)
    deciders_warning: int = Field(ge=1, le=2)
    deciders_fine: int = Field(ge=1, le=2)
    consequences: list[Consequence] = Field(min_length=1, max_length=4)
    non_cumulative: bool
    visibility: Visibility


class PolicyIn(BaseModel):
    """Sans `settings`, les réglages du modèle choisi s'appliquent tels quels."""

    template: Template
    settings: PolicySettings | None = None


class PolicyOut(BaseModel):
    id: UUID | None  # None : modèle par défaut, jamais enregistré
    version: int
    template: Template
    settings: PolicySettings
    effective_from: datetime | None
    created_by: UUID | None
    created_at: datetime | None


class PolicyOverview(BaseModel):
    current: PolicyOut
    history: list[PolicyOut]
    templates: dict[Template, PolicySettings]
