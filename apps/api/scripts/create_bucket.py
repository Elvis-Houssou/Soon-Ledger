"""Crée le seau des preuves (RustFS en local) et sa règle CORS pour le front. Idempotent."""

import base64
import hashlib

import httpx

from soon_ledger.core import clock
from soon_ledger.core.config import get_settings
from soon_ledger.modules.files.domain import presign

s = get_settings()


def url(method: str, key: str, extra: dict[str, str] | None = None) -> str:
    return presign(
        method,
        endpoint=s.s3_endpoint,
        region=s.s3_region,
        bucket="",
        key=key,
        access_key=s.s3_access_key_id,
        secret_key=s.s3_secret_access_key.get_secret_value(),
        now=clock.now(),
        extra=extra,
    )


r = httpx.put(url("PUT", s.s3_bucket))
print("seau :", r.status_code, "" if r.status_code in (200, 409) else r.text[:200])

# Le navigateur envoie les fichiers directement au stockage : autoriser l'origine du front.
cors = f"""<CORSConfiguration><CORSRule>
<AllowedOrigin>{s.web_origin}</AllowedOrigin>
<AllowedMethod>PUT</AllowedMethod><AllowedMethod>GET</AllowedMethod><AllowedMethod>HEAD</AllowedMethod>
<AllowedHeader>*</AllowedHeader><MaxAgeSeconds>3600</MaxAgeSeconds>
</CORSRule></CORSConfiguration>""".encode()
md5 = base64.b64encode(hashlib.md5(cors).digest()).decode()  # noqa: S324 (exigé par S3)
r = httpx.put(url("PUT", s.s3_bucket, {"cors": ""}), content=cors, headers={"Content-MD5": md5})
print("cors :", r.status_code, "" if r.status_code == 200 else r.text[:300])
