"""Règles pures des fichiers : types et tailles acceptés, signature d'URL S3 (SigV4)."""

import hashlib
import hmac
from datetime import datetime
from urllib.parse import quote, urlsplit

MAX_BYTES = 10 * 1024 * 1024  # 10 Mo au MVP
ALLOWED_TYPES = frozenset(
    {
        "application/pdf",
        "image/png",
        "image/jpeg",
        "image/webp",
        "image/gif",
        "text/plain",
        "text/csv",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    }
)


def file_problem(content_type: str, size: int) -> str | None:
    if content_type not in ALLOWED_TYPES:
        return "Type de fichier non accepté (PDF, image, texte, Word, Excel, PowerPoint)."
    if not 0 < size <= MAX_BYTES:
        return "Le fichier dépasse 10 Mo."
    return None


def _q(value: str) -> str:
    return quote(value, safe="-_.~")


def presign(
    method: str,
    *,
    endpoint: str,
    region: str,
    bucket: str,
    key: str,
    access_key: str,
    secret_key: str,
    now: datetime,
    expires: int = 300,
    extra: dict[str, str] | None = None,
) -> str:
    """URL signée AWS SigV4 en paramètres de requête (S3, R2, MinIO ; chemin style « path »)."""
    stamp = now.strftime("%Y%m%dT%H%M%SZ")
    day = stamp[:8]
    host = urlsplit(endpoint).netloc
    path = "/".join(["", *([bucket] if bucket else []), quote(key, safe="/")])
    scope = f"{day}/{region}/s3/aws4_request"
    params = {
        "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
        "X-Amz-Credential": f"{access_key}/{scope}",
        "X-Amz-Date": stamp,
        "X-Amz-Expires": str(expires),
        "X-Amz-SignedHeaders": "host",
        **(extra or {}),
    }
    query = "&".join(f"{_q(k)}={_q(v)}" for k, v in sorted(params.items()))
    canonical = f"{method}\n{path}\n{query}\nhost:{host}\n\nhost\nUNSIGNED-PAYLOAD"
    to_sign = "\n".join(
        ["AWS4-HMAC-SHA256", stamp, scope, hashlib.sha256(canonical.encode()).hexdigest()]
    )
    k = f"AWS4{secret_key}".encode()
    for part in (day, region, "s3", "aws4_request"):
        k = hmac.new(k, part.encode(), hashlib.sha256).digest()
    signature = hmac.new(k, to_sign.encode(), hashlib.sha256).hexdigest()
    return f"{endpoint.rstrip('/')}{path}?{query}&X-Amz-Signature={signature}"
