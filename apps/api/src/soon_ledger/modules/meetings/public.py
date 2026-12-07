"""Interface publique du module meetings (utilisée par les traitements planifiés)."""

from soon_ledger.modules.meetings.service import send_reminders

__all__ = ["send_reminders"]
