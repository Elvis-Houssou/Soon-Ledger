"""Envoi d'e-mails. Local : Mailpit (http://localhost:8025). Production : Resend en SMTP."""

import smtplib
from email.message import EmailMessage
from typing import Literal

from starlette.concurrency import run_in_threadpool
from starlette.requests import Request

from soon_ledger.core.config import get_settings


def deliver(to: str, subject: str, body: str) -> None:
    """Envoi SMTP. Avec identifiants (Resend : smtp.resend.com:587), la connexion passe en TLS."""
    settings = get_settings()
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
