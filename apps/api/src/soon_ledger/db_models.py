"""Importe tous les modèles pour Alembic (métadonnées complètes). Ne pas importer ailleurs."""

from soon_ledger.core.db import Base
from soon_ledger.modules.accountability import models as _accountability
from soon_ledger.modules.audit import models as _audit
from soon_ledger.modules.files import models as _files
from soon_ledger.modules.finance import models as _finance
from soon_ledger.modules.identity import models as _identity
from soon_ledger.modules.meetings import models as _meetings
from soon_ledger.modules.notifications import models as _notifications
from soon_ledger.modules.organizations import models as _organizations
from soon_ledger.modules.policy import models as _policy
from soon_ledger.modules.proofs import models as _proofs
from soon_ledger.modules.rulebook import models as _rulebook
from soon_ledger.modules.work import models as _work

__all__ = [
    "Base",
    "_accountability",
    "_audit",
    "_files",
    "_finance",
    "_identity",
    "_meetings",
    "_notifications",
    "_organizations",
    "_policy",
    "_proofs",
    "_rulebook",
    "_work",
]
