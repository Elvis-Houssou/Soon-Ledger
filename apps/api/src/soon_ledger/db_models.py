"""Importe tous les modèles pour Alembic (métadonnées complètes). Ne pas importer ailleurs."""

from soon_ledger.core.db import Base
from soon_ledger.modules.audit import models as _audit
from soon_ledger.modules.files import models as _files
from soon_ledger.modules.identity import models as _identity
from soon_ledger.modules.organizations import models as _organizations
from soon_ledger.modules.proofs import models as _proofs
from soon_ledger.modules.work import models as _work

__all__ = ["Base", "_audit", "_files", "_identity", "_organizations", "_proofs", "_work"]
