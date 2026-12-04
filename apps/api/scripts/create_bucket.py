"""Crée le seau des preuves dans le stockage local (RustFS). Idempotent."""

import httpx

from soon_ledger.core import clock
from soon_ledger.core.config import get_settings
from soon_ledger.modules.files.domain import presign

s = get_settings()
url = presign(
    "PUT",
    endpoint=s.s3_endpoint,
    region=s.s3_region,
    bucket="",
    key=s.s3_bucket,
    access_key=s.s3_access_key_id,
    secret_key=s.s3_secret_access_key.get_secret_value(),
    now=clock.now(),
)
r = httpx.put(url)
print(r.status_code, "créé" if r.status_code == 200 else r.text[:200])
