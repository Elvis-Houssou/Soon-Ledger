"""Interface publique du module notifications (utilisée par work et accountability)."""

from soon_ledger.modules.notifications.domain import Kind
from soon_ledger.modules.notifications.service import notify, send_outbox

__all__ = ["Kind", "notify", "send_outbox"]
