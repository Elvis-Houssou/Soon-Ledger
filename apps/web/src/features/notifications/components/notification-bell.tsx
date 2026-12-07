"use client";

import { AlertTriangle, Bell, CalendarClock, CheckCircle2, CheckCheck, FileCheck2, Video, Gavel, MessageSquareWarning, UserPlus, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { isoDay, relativeTime } from "@/features/tasks/queries";
import { useRouter } from "@/i18n/navigation";
import { notificationHref, useMarkAllRead, useMarkRead, useNotifications, type Notification, type NotificationKind } from "../queries";

const ICONS: Record<NotificationKind, [LucideIcon, string]> = {
  task_assigned: [UserPlus, "bg-(--c-eff6ff) text-brand"],
  task_due_soon: [CalendarClock, "bg-(--c-fffbeb) text-warning-text"],
  proof_submitted: [FileCheck2, "bg-(--c-eff6ff) text-brand"],
  changes_requested: [MessageSquareWarning, "bg-(--c-fffbeb) text-warning-text"],
  task_validated: [CheckCircle2, "bg-(--c-ecfdf5) text-success-text"],
  breach_reported: [AlertTriangle, "bg-(--c-fef2f2) text-danger-text"],
  breach_decided: [Gavel, "bg-surface-2 text-ink-2"],
  meeting_reminder: [Video, "bg-(--c-eff6ff) text-(--c-1d4ed8)"],
};

/** Écran 26 : cloche de l'en-tête et centre de notifications. */
export function NotificationBell() {
  const t = useTranslations("notifications");
  const { orgId, slug } = useWorkspace();
  const query = useNotifications(orgId);
  const markRead = useMarkRead(orgId);
  const markAll = useMarkAllRead(orgId);
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const unread = query.data?.unread ?? 0;
  const seen = useRef<number | null>(null);

  // Le badge et la cloche s'agitent une fois quand le compteur augmente (spec 26), pas au premier chargement.
  useGSAP(
    () => {
      const grew = seen.current !== null && unread > seen.current;
      seen.current = unread;
      if (!grew || prefersReducedMotion()) return;
      gsap.from(".nb-badge", { scale: 0.6, duration: 0.35, ease: "back.out(2)" });
      gsap.fromTo(".nb-bell", { rotate: -12 }, { rotate: 0, duration: 0.4, ease: "elastic.out(1, 0.4)" });
    },
    { scope: root, dependencies: [unread] },
  );
  useGSAP(
    () => {
      if (!open || prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".nb-panel", { y: -6, scale: 0.98, autoAlpha: 0, transformOrigin: "top right", duration: 0.2 })
        .from(".nb-row", { y: 6, autoAlpha: 0, duration: 0.2, stagger: 0.025 }, 0.05);
    },
    { scope: root, dependencies: [open, unreadOnly] },
  );

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const items = (query.data?.items ?? []).filter((n) => !unreadOnly || !n.read_at);
  const today = isoDay(new Date());
  const groups = [
    { key: "today", rows: items.filter((n) => isoDay(new Date(n.created_at)) === today) },
    { key: "earlier", rows: items.filter((n) => isoDay(new Date(n.created_at)) !== today) },
  ].filter((g) => g.rows.length);

  const openItem = (n: Notification) => {
    if (!n.read_at) markRead.mutate(n.id);
    setOpen(false);
    router.push(notificationHref(slug, n));
  };

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={unread ? t("bellUnread", { n: unread }) : t("bell")}
        className="relative rounded-button p-2 text-ink-2 hover:bg-surface-2 hover:text-ink"
      >
        <Bell className="nb-bell size-5" aria-hidden />
        {unread > 0 && (
          <span className="nb-badge absolute top-1 right-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-danger px-1 text-[11px] leading-none font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>
      {open && (
        <div role="dialog" aria-label={t("title")} className="nb-panel absolute right-0 mt-2 w-[min(420px,calc(100vw-2rem))] rounded-card border border-line bg-surface shadow-[0_12px_32px_-8px_rgb(15_23_42/0.18)]">
          <div className="flex items-center justify-between gap-3 px-4 pt-4">
            <h2 className="text-[16px] font-semibold text-ink">{t("title")}</h2>
            <button
              type="button"
              disabled={!unread}
              onClick={() => markAll.mutate()}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand hover:underline disabled:text-ink-3 disabled:no-underline"
            >
              <CheckCheck className="size-4" aria-hidden />
              {t("markAll")}
            </button>
          </div>
          <div role="tablist" className="mt-3 flex gap-5 border-b border-line px-4">
            {[false, true].map((only) => (
              <button
                key={String(only)}
                role="tab"
                type="button"
                aria-selected={unreadOnly === only}
                onClick={() => setUnreadOnly(only)}
                className={`-mb-px border-b-2 pb-2 text-[13.5px] font-medium transition-colors ${unreadOnly === only ? "border-brand text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}
              >
                {only ? t("unreadTab", { n: unread }) : t("all")}
              </button>
            ))}
          </div>
          <div className="max-h-[min(480px,70vh)] overflow-y-auto py-1">
            {query.isPending ? (
              <div aria-busy="true" className="space-y-2 p-4">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="sl-shimmer block h-12 rounded-input" />
                ))}
              </div>
            ) : groups.length === 0 ? (
              <div className="nb-row flex flex-col items-center px-6 py-10 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-(--c-ecfdf5) text-success-text">
                  <CheckCheck className="size-5" aria-hidden />
                </span>
                <p className="mt-3 text-[14.5px] font-semibold text-ink">{t("emptyTitle")}</p>
                <p className="mt-1 text-[13.5px] text-ink-2">{t("emptyText")}</p>
              </div>
            ) : (
              groups.map((g) => (
                <section key={g.key}>
                  <h3 className="px-4 pt-3 pb-1 text-[12px] font-semibold tracking-wide text-ink-3 uppercase">{t(`groups.${g.key}`)}</h3>
                  <ul>
                    {g.rows.map((n) => (
                      <li key={n.id} className="nb-row">
                        <Row n={n} onOpen={() => openItem(n)} />
                      </li>
                    ))}
                  </ul>
                </section>
              ))
            )}
          </div>
          <p className="border-t border-line px-4 py-3 text-[12.5px] text-ink-2">{t("emailNote")}</p>
        </div>
      )}
    </div>
  );
}

function Row({ n, onOpen }: { n: Notification; onOpen: () => void }) {
  const t = useTranslations("notifications");
  const to = useTranslations("labels.breachOutcome");
  const [Icon, tint] = ICONS[n.kind];
  const data = n.data as { actor?: string; title?: string; reason?: string; outcome?: string | null };
  const detail = data.reason || (data.outcome && to.has(data.outcome) ? to(data.outcome) : "");
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 px-4 py-2.5 text-left hover:bg-surface-2">
      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${tint}`} aria-hidden>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[13.5px] leading-snug ${n.read_at ? "text-ink-2" : "font-medium text-ink"}`}>
          {t(`kind.${n.kind}`, { actor: data.actor || t("someone"), title: data.title ?? "" })}
        </span>
        {detail && <span className="mt-0.5 block truncate text-[12.5px] text-ink-2">{detail}</span>}
        <span className="mt-0.5 block text-[12px] text-ink-3">{relativeTime(n.created_at)}</span>
      </span>
      {!n.read_at && <span className="mt-2 size-2 shrink-0 rounded-full bg-brand" aria-label={t("unread")} />}
    </button>
  );
}
