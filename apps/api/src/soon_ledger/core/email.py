"""Envoi d'e-mails. Local : Mailpit (http://localhost:8025) en SMTP. Production : API HTTP de Brevo.

Render gratuit bloque les ports SMTP sortants (25, 465, 587) : avec BREVO_API_KEY, l'envoi passe
par HTTPS (443).
"""

import smtplib
from email.message import EmailMessage
from email.utils import parseaddr
from typing import Literal

import httpx
from starlette.concurrency import run_in_threadpool
from starlette.requests import Request

from soon_ledger.core.config import get_settings

BREVO_URL = "https://api.brevo.com/v3/smtp/email"


def deliver(to: str, subject: str, body: str) -> None:
    """Envoi par l'API Brevo si la clé est fournie, sinon SMTP (TLS dès qu'il y a des identifiants).

    Lève une exception en cas d'échec : l'outbox la note et réessaie plus tard.
    """
    settings = get_settings()
    if settings.brevo_api_key is not None:
        name, address = parseaddr(settings.mail_from)
        response = httpx.post(
            BREVO_URL,
            headers={"api-key": settings.brevo_api_key.get_secret_value()},
            json={
                "sender": {"name": name or "SOON LEDGER", "email": address},
                "to": [{"email": to}],
                "subject": subject,
                "textContent": body,
            },
            timeout=10,
        )
        response.raise_for_status()
        return
    message = EmailMessage()
    message["From"] = settings.mail_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
        if settings.smtp_password is not None:
            smtp.starttls()
            smtp.login(settings.smtp_username, settings.smtp_password.get_secret_value())
        smtp.send_message(message)


async def send_email(to: str, subject: str, body: str) -> None:
    """Appelé en tâche de fond, après validation de la transaction.

    shortcut: e-mails de compte (invitation, mot de passe) hors outbox : un envoi peut se perdre
    si le SMTP tombe. Les notifications, elles, passent par l'outbox (ADR 010).
    """
    if get_settings().environment == "test":
        return
    await run_in_threadpool(deliver, to, subject, body)


Lang = Literal["fr", "en"]


def email_lang(request: Request) -> Lang:
    """Langue choisie dans l'interface : le cookie de next-intl arrive avec chaque appel /api."""
    return "en" if request.cookies.get("NEXT_LOCALE") == "en" else "fr"


def web_link(lang: Lang, path: str) -> str:
    """Lien vers le site dans la bonne langue (le français n'a pas de préfixe)."""
    return f"{get_settings().web_origin}{'/en' if lang == 'en' else ''}{path}"
