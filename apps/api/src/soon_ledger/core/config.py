from functools import lru_cache
from typing import Literal

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: Literal["development", "test", "production"] = "development"
    # Rôle applicatif (soumis au RLS) et rôle propriétaire (migrations uniquement).
    database_url: str = "postgresql+asyncpg://soon_app:soon_app@localhost:5433/soon_ledger"
    migration_database_url: str = (
        "postgresql+psycopg://postgres:postgres@localhost:5433/soon_ledger"
    )
    jwt_signing_key: SecretStr = SecretStr("dev-only-change-me-dev-only-change-me")
    # Origine publique du front : liens dans les e-mails, CSRF, retour de Google.
    web_origin: str = "http://localhost:3000"

    smtp_host: str = "localhost"
    smtp_port: int = 1025
    mail_from: str = "SOON LEDGER <no-reply@soonledger.local>"
    # Production : SMTP de Brevo (provisoire) ou de Resend, voir .env.example.
    # Vide en local (Mailpit sans authentification).
    smtp_username: str = "resend"
    smtp_password: SecretStr | None = None
    # Clé API Brevo (xkeysib-…) : envoi par HTTPS au lieu du SMTP, que Render gratuit bloque.
    brevo_api_key: SecretStr | None = None

    # Stockage objet S3 : MinIO en local (valeurs de dev publiques), Cloudflare R2 en production.
    s3_endpoint: str = "http://localhost:9000"
    s3_region: str = "us-east-1"  # « auto » pour R2
    s3_bucket: str = "soon-ledger"
    s3_access_key_id: str = "soonledger"
    s3_secret_access_key: SecretStr = SecretStr("soonledger-dev-only")

    # 2FA : clé de chiffrement des secrets TOTP (indépendante de la clé JWT, à ne jamais changer
    # sans migrer les secrets). La 2FA est facultative et recommandée dans « Mon compte » ;
    # REQUIRE_ADMIN_2FA=true l'impose aux Admins (écran d'activation, retrait interdit).
    totp_encryption_key: SecretStr = SecretStr("dev-only-totp-key-change-me")
    require_admin_2fa: bool = False

    # Hébergement sans cron (Render gratuit) : l'API envoie elle-même les e-mails en attente toutes
    # les N secondes tant qu'elle est éveillée (0 = désactivé, le cron de l'hébergeur s'en charge),
    # et un planificateur externe lance les autres traitements par POST /api/v1/jobs/{nom}.
    outbox_loop_seconds: int = 0
    jobs_token: SecretStr | None = None

    google_client_id: str | None = None
    google_client_secret: SecretStr | None = None

    @property
    def secure_cookies(self) -> bool:
        return self.environment == "production"


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if (
        settings.environment == "production"
        and "dev-only" in settings.jwt_signing_key.get_secret_value()
    ):
        raise RuntimeError("JWT_SIGNING_KEY doit être défini en production")
    if (
        settings.environment == "production"
        and "dev-only" in settings.s3_secret_access_key.get_secret_value()
    ):
        raise RuntimeError("S3_SECRET_ACCESS_KEY doit être défini en production")
    if (
        settings.environment == "production"
        and "dev-only" in settings.totp_encryption_key.get_secret_value()
    ):
        raise RuntimeError("TOTP_ENCRYPTION_KEY doit être défini en production")
    return settings
