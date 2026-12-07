"""Interface publique du module files (utilisée par proofs)."""

from soon_ledger.modules.files.service import confirmed_file, files_by_ids

__all__ = ["confirmed_file", "files_by_ids"]
