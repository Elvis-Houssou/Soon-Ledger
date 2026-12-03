"""Écrit le contrat OpenAPI de l'API (source des types TS, ADR 011)."""

import json
import sys
from pathlib import Path

from soon_ledger.main import create_app

out = Path(sys.argv[1])
out.write_text(json.dumps(create_app().openapi(), indent=2, ensure_ascii=False) + "\n", "utf-8")
