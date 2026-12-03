"""Empreinte chaînée de l'audit : modifier ou retirer un événement casse toute la suite."""

import hashlib
import json
from datetime import datetime
from typing import Any
from uuid import UUID


def chain_hash(
    prev_hash: str | None,
    *,
    organization_id: UUID,
    actor_user_id: UUID | None,
    action: str,
    object_type: str,
    object_id: UUID,
    before: dict[str, Any] | None,
    after: dict[str, Any] | None,
    occurred_at: datetime,
) -> str:
    canonical = json.dumps(
        {
            "org": str(organization_id),
            "actor": str(actor_user_id) if actor_user_id else None,
            "action": action,
            "type": object_type,
            "id": str(object_id),
            "before": before,
            "after": after,
            "at": occurred_at.isoformat(),
        },
        sort_keys=True,
        separators=(",", ":"),
        default=str,
    )
    return hashlib.sha256(f"{prev_hash or ''}|{canonical}".encode()).hexdigest()
