"""Créer, lister et lire les notifications ; envoyer l'outbox (job)."""

from collections.abc import Iterable
from datetime import date
from typing import Any
from uuid import UUID

from sqlalchemy import func, select, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.concurrency import run_in_threadpool

from soon_ledger.core import clock
from soon_ledger.core.email import deliver, web_link
from soon_ledger.core.errors import NotFound
from soon_ledger.core.tenancy import RequestContext
from soon_ledger.modules.notifications import domain
from soon_ledger.modules.notifications.domain import Kind
from soon_ledger.modules.notifications.models import EmailOutbox, Notification
from soon_ledger.modules.notifications.schemas import NotificationOut, NotificationsOut
from soon_ledger.modules.organizations import public as organizations

MAX_ATTEMPTS = 5
PATHS = {"task": "tasks", "breach": "accountability", "meeting": "meetings"}


def _json(v: Any) -> Any:
    return v.isoformat() if isinstance(v, date) else str(v) if isinstance(v, UUID) else v


async def notify(
    session: AsyncSession,
    *,
    org_id: UUID,
    recipients: Iterable[UUID | None],
    kind: Kind,
    subject_type: str,
    subject_id: UUID,
    actor_id: UUID | None,
    data: dict[str, Any],
    dedupe_key: str | None = None,
) -> int:
    """Notification in-app + e-mail en outbox, dans la transaction de l'action.

    L'auteur de l'action n'est jamais notifié de son propre geste.
    """
    targets = {r for r in recipients if r is not None and r != actor_id}
    if not targets:
        return 0
    contacts = await organizations.active_contacts(session, org_id)
    org = await organizations.organization_brief(session, org_id)
    actor = contacts.get(actor_id) if actor_id else None
    payload = {k: _json(v) for k, v in data.items()} | {"actor": actor.full_name if actor else ""}
    # shortcut: e-mails en français (pas encore de langue préférée par personne) ; l'in-app suit
    # la langue de l'interface. À changer quand le profil aura une langue.
    # Une réunion n'a pas de page dédiée : le lien ouvre la page des réunions.
    target = "" if subject_type == "meeting" else f"/{subject_id}"
    link = web_link("fr", f"/{org.slug}/{PATHS[subject_type]}{target}")
    created = 0
    for uid in sorted(targets):
        contact = contacts.get(uid)
        if contact is None:  # membre désactivé : rien à envoyer
            continue
        stmt = (
            insert(Notification)
            .values(
                organization_id=org_id,
                user_id=uid,
                kind=kind.value,
                subject_type=subject_type,
                subject_id=subject_id,
                actor_id=actor_id,
                data=payload,
                dedupe_key=dedupe_key,
            )
            .on_conflict_do_nothing()
            .returning(Notification.id)
        )
        notification_id = await session.scalar(stmt)
        if notification_id is None:  # déjà envoyée (job relancé)
            continue
        subject, body = domain.render(kind, payload, "fr", org.name, link)
        session.add(
            EmailOutbox(
                organization_id=org_id,
                notification_id=notification_id,
                to_email=contact.email,
                subject=subject[:300],
                body=body,
            )
        )
        created += 1
    await session.flush()
    return created


async def list_mine(session: AsyncSession, ctx: RequestContext, limit: int) -> NotificationsOut:
    mine = Notification.user_id == ctx.user_id
    rows = await session.scalars(
        select(Notification).where(mine).order_by(Notification.created_at.desc()).limit(limit)
    )
    unread = await session.scalar(select(func.count()).where(mine, Notification.read_at.is_(None)))
    return NotificationsOut(
        unread=unread or 0,
        items=[NotificationOut.model_validate(n, from_attributes=True) for n in rows],
    )


async def mark_read(session: AsyncSession, ctx: RequestContext, notification_id: UUID) -> None:
    n = await session.get(Notification, notification_id)
    if n is None or n.user_id != ctx.user_id:
        raise NotFound("NOTIFICATION_NOT_FOUND", "Notification introuvable.")
    n.read_at = n.read_at or clock.now()
    await session.flush()


async def mark_all_read(session: AsyncSession, ctx: RequestContext) -> None:
    await session.execute(
        update(Notification)
        .where(Notification.user_id == ctx.user_id, Notification.read_at.is_(None))
        .values(read_at=clock.now())
    )


async def send_outbox(session: AsyncSession, batch: int = 100) -> tuple[int, int]:
    """Envoie les e-mails en attente de l'organisation courante ; un échec est retenté plus tard."""
    rows = await session.scalars(
        select(EmailOutbox)
        .where(EmailOutbox.sent_at.is_(None), EmailOutbox.attempts < MAX_ATTEMPTS)
        .order_by(EmailOutbox.created_at)
        .limit(batch)
        .with_for_update(skip_locked=True)
    )
    sent = failed = 0
    for mail in rows:
        mail.attempts += 1
        try:
            await run_in_threadpool(deliver, mail.to_email, mail.subject, mail.body)
        except Exception as exc:
            mail.last_error = str(exc)[:500]
            failed += 1
        else:
            mail.sent_at, mail.last_error = clock.now(), None
            sent += 1
    await session.flush()
    return sent, failed
