"""Envoi d'e-mails. Local : Mailpit (http://localhost:8025). Production : Resend (Sprint 5)."""

import smtplib
from email.message import EmailMessage

from starlette.concurrency import run_in_threadpool

from soon_ledger.core.config import get_settings


def _send(to: str, subject: str, body: str) -> None:
    settings = get_settings()
    message = EmailMessage()
    message["From"] = settings.mail_from
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
        smtp.send_message(message)


async def send_email(to: str, subject: str, body: str) -> None:
    """Appelé en tâche de fond, après validation de la transaction.

    shortcut: pas encore d'outbox (un e-mail peut se perdre si le SMTP tombe) ;
    l'outbox arrive avec les notifications au Sprint 5 (ADR 010).
    """
    if get_settings().environment == "test":
        return
    await run_in_threadpool(_send, to, subject, body)
