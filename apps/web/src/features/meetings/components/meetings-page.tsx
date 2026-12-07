"use client";

import { Bell, BarChart3, CalendarDays, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Circle, Clock3, ExternalLink, FileText, Link2, Pencil, Plus, Repeat, Search, Trash2, Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { intlLocale } from "@/i18n/client-locale";
import { ConfirmDialog } from "@/features/finance/components/bits";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import {
  ORGANIZERS,
  addDays,
  hhmm,
  joinHref,
  meetingDays,
  meetingInput,
  monthLabel,
  mondayOf,
  shortDay,
  todayIn,
  useDeleteRecap,
  useMeetings,
  useSaveMeeting,
  zonedDay,
  type Meeting,
  type Recap,
} from "../queries";
import { useReminderLabel, useSourceLabel } from "./labels";
import { MeetingPanel } from "./meeting-panel";
import { RecapPanel } from "./recap-panel";

type Status = "all" | "active" | "inactive";
type Panel = { kind: "meeting"; meeting?: Meeting } | { kind: "recap"; recap?: Recap } | null;
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const capitalize = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

/** Heure courante rafraîchie toutes les 30 s (compte à rebours, réunions passées de la semaine). */
function useNow(ms = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** Écran 31 : prochaine réunion, planning, récapitulatifs, semaine et calendrier. */
export function MeetingsPage() {
  const t = useTranslations("meetings");
  const tc = useTranslations("common");
  const { orgId, membership } = useWorkspace();
  const query = useMeetings(orgId);
  const root = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<Panel>(null);
  const organizer = membership.roles.some((r) => ORGANIZERS.includes(r));
  const data = query.data;

  useGSAP(
    () => {
      if (!data) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.15 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".mt-title", { autoAlpha: 0, y: 12, duration: 0.35 }, 0.1)
        .from(".mt-sub", { autoAlpha: 0, y: 6, duration: 0.25, ease: "power2.out" }, 0.18)
        .from(".mt-action", { autoAlpha: 0, y: 8, scale: 0.98, duration: 0.28, stagger: 0.06, ease: "power2.out", clearProps: "transform" }, 0.22)
        .from(".mt-next", { autoAlpha: 0, y: 14, duration: 0.4 }, 0.24)
        .from(".mt-next-badge", { autoAlpha: 0, scale: 0.92, duration: 0.25, ease: "back.out(1.3)" }, 0.34)
        .from(".mt-next-icon", { scale: 0.85, rotate: -8, duration: 0.3, ease: "power2.out" }, 0.36)
        .from(".mt-countdown", { autoAlpha: 0, scale: 0.94, duration: 0.3, ease: "power2.out" }, 0.44)
        .from(".mt-planning", { autoAlpha: 0, y: 12, duration: 0.35 }, 0.32)
        .fromTo(".mt-card", { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.065, clearProps: "transform,opacity,visibility" }, 0.42)
        .from(".mt-recaps", { autoAlpha: 0, y: 14, duration: 0.35 }, 0.45)
        .from(".mt-recap", { autoAlpha: 0, y: 8, duration: 0.25, stagger: 0.055, ease: "power2.out", clearProps: "transform" }, 0.55)
        .from(".mt-side", { autoAlpha: 0, x: 12, duration: 0.35, stagger: 0.1, clearProps: "transform" }, 0.3)
        .from(".mt-week-line", { autoAlpha: 0, y: 6, duration: 0.22, stagger: 0.05, ease: "power2.out" }, 0.55);
    },
    { scope: root, dependencies: [!!data] },
  );

  if (query.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(query.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => query.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!data) return <MeetingsSkeleton />;

  const active = data.meetings.filter((m) => m.active && m.next_at);
  const next = active.toSorted((a, b) => a.next_at!.localeCompare(b.next_at!))[0];

  return (
    <div ref={root} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
      <div className="min-w-0 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="mt-title text-[30px] font-bold tracking-[-0.02em] text-ink">{t("title")}</h1>
            <p className="mt-sub mt-1 text-[15.5px] text-ink-2">{t("subtitle")}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="secondary" className="mt-action active:scale-[0.97]" onClick={() => setPanel({ kind: "recap" })}>
              <Upload className="size-4" aria-hidden />
              {t("publishRecap")}
            </Button>
            {organizer && (
              <Button className="mt-action active:scale-[0.97]" onClick={() => setPanel({ kind: "meeting" })}>
                <CalendarDays className="size-4" aria-hidden />
                {t("planMeeting")}
              </Button>
            )}
          </div>
        </div>

        {next && <NextMeeting meeting={next} timezone={data.timezone} />}

        <Planning meetings={data.meetings} timezone={data.timezone} organizer={organizer} onPlan={() => setPanel({ kind: "meeting" })} onEdit={(m) => setPanel({ kind: "meeting", meeting: m })} />

        <Recaps recaps={data.recaps} meetings={data.meetings} onEdit={(r) => setPanel({ kind: "recap", recap: r })} />
      </div>

      <aside className="space-y-5">
        <Week meetings={data.meetings} recaps={data.recaps} timezone={data.timezone} />
        <MonthCalendar meetings={data.meetings} timezone={data.timezone} />
      </aside>

      {panel?.kind === "meeting" && <MeetingPanel meeting={panel.meeting} timezone={data.timezone} onClose={() => setPanel(null)} />}
      {panel?.kind === "recap" && <RecapPanel recap={panel.recap} meetings={data.meetings} timezone={data.timezone} onClose={() => setPanel(null)} />}
    </div>
  );
}

/** Bandeau « Prochaine réunion » : compte à rebours recalculé sur l'heure réelle, teinte ambre sous 1 h. */
function NextMeeting({ meeting, timezone }: { meeting: Meeting; timezone: string }) {
  const t = useTranslations("meetings");
  const reminderLabel = useReminderLabel();
  const now = useNow();
  const minutes = Math.max(0, Math.round((Date.parse(meeting.next_at!) - now) / 60_000));
  const soon = minutes < 60;
  const href = joinHref(meeting.location);
  const value = useRef<HTMLSpanElement>(null);
  const label = minutes >= 1440 ? t("inDays", { d: Math.floor(minutes / 1440), h: Math.floor((minutes % 1440) / 60) }) : minutes >= 60 ? t("inHours", { h: Math.floor(minutes / 60), m: minutes % 60 }) : t("inMinutes", { m: minutes });
  const seen = useRef(label);
  useGSAP(
    () => {
      if (seen.current === label) return;
      seen.current = label;
      if (!prefersReducedMotion()) gsap.fromTo(value.current, { y: 5, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.18, ease: "power2.out" });
    },
    { dependencies: [label] },
  );
  const day = zonedDay(meeting.next_at!, timezone);
  const time = new Intl.DateTimeFormat(intlLocale(), { hour: "2-digit", minute: "2-digit", timeZone: timezone }).format(new Date(meeting.next_at!));

  return (
    <section
      aria-labelledby="next-meeting"
      className={`mt-next rounded-card border p-5 transition-colors duration-300 ${soon ? "border-(--c-bfdbfe) bg-(--c-eff6ff)" : "border-line bg-surface"}`}
    >
      <div className="flex flex-wrap items-start gap-4">
        <span className="mt-next-icon grid size-12 shrink-0 place-items-center rounded-xl bg-(--c-dbeafe) text-brand">
          <CalendarDays className="size-6" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <span className="mt-next-badge inline-block rounded-md bg-(--c-dbeafe) px-2 py-0.5 text-[12.5px] font-semibold text-(--c-1d4ed8)">{t("nextMeeting")}</span>
          <h2 id="next-meeting" className="mt-1.5 text-[19px] font-bold text-ink">
            {t("nextLine", { title: meeting.title, day: shortDay(day), time })}
          </h2>
        </div>
        <span
          className={`mt-countdown inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[15px] font-semibold transition-colors duration-300 ${soon ? "bg-(--c-fef3c7) text-warning-text" : "bg-(--c-dbeafe) text-(--c-1d4ed8)"}`}
          aria-live="polite"
        >
          <Clock3 className="size-4" aria-hidden />
          <span ref={value}>{label}</span>
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 sm:pl-16">
        {meeting.location && (
          <span className="inline-flex h-10 max-w-full min-w-0 items-center gap-2 rounded-input border border-line bg-surface px-3 text-[14px] text-ink">
            <Link2 className="size-4 shrink-0 text-ink-2" aria-hidden />
            <span className="truncate">{meeting.location}</span>
          </span>
        )}
        {href && (
          <a href={href} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-button bg-brand px-4 text-[14.5px] font-medium text-white transition-[background-color,scale] hover:bg-(--c-1d4fd8) active:scale-[0.97]">
            {t("join")}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        )}
        {!!meeting.reminders?.length && (
          <span className="inline-flex items-center gap-1.5 text-[14px] text-ink-2">
            <Bell className="size-4" aria-hidden />
            {t("remindersLine", { list: meeting.reminders.toSorted((a, b) => b - a).map((r) => reminderLabel(r).replace(/^./, (c) => c.toLowerCase())).join(" · ") })}
          </span>
        )}
      </div>
    </section>
  );
}

/** Planning : une carte par réunion, prochaine date, interrupteur « Active » optimiste. */
function Planning({ meetings, timezone, organizer, onPlan, onEdit }: { meetings: Meeting[]; timezone: string; organizer: boolean; onPlan: () => void; onEdit: (m: Meeting) => void }) {
  const t = useTranslations("meetings");
  const [status, setStatus] = useState<Status>("all");
  const list = meetings.filter((m) => status === "all" || (status === "active") === m.active);
  const box = useRef<HTMLUListElement>(null);
  const seen = useRef(status);
  useGSAP(
    () => {
      if (seen.current === status) return;
      seen.current = status;
      // fromTo et clearProps : la carte a une transition CSS d'opacité (atténuation « désactivée ») qui fausserait un from.
      if (!prefersReducedMotion()) gsap.fromTo(".mt-card", { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.04, ease: "power2.out", clearProps: "transform,opacity,visibility" });
    },
    { scope: box, dependencies: [status] },
  );

  return (
    <section aria-labelledby="planning" className="mt-planning rounded-card border border-line bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="planning" className="flex items-center gap-2.5 text-[19px] font-bold text-ink">
          <CalendarDays className="size-5" aria-hidden />
          {t("planning")}
        </h2>
        <SelectMenu
          label={t("statusFilter")}
          value={status}
          align="right"
          options={(["all", "active", "inactive"] as Status[]).map((s) => ({ value: s, label: t(`status.${s}`) }))}
          onChange={setStatus}
        />
      </div>
      {list.length ? (
        <ul ref={box} className="space-y-2.5">
          {list.map((m) => (
            <MeetingCard key={m.id} meeting={m} timezone={timezone} organizer={organizer} onEdit={() => onEdit(m)} />
          ))}
        </ul>
      ) : (
        <div className="rounded-input border border-dashed border-line px-4 py-8 text-center">
          <p className="font-semibold text-ink">{t(meetings.length ? "emptyFiltered" : "emptyTitle")}</p>
          {!meetings.length && <p className="mx-auto mt-1 max-w-md text-[14px] text-ink-2">{t(organizer ? "emptyDetail" : "emptyMember")}</p>}
          {!meetings.length && organizer && (
            <Button className="mt-4" onClick={onPlan}>
              <Plus className="size-4" aria-hidden />
              {t("planMeeting")}
            </Button>
          )}
        </div>
      )}
    </section>
  );
}

function MeetingCard({ meeting: m, timezone, organizer, onEdit }: { meeting: Meeting; timezone: string; organizer: boolean; onEdit: () => void }) {
  const t = useTranslations("meetings");
  const reminderLabel = useReminderLabel();
  const toast = useToast();
  const { orgId } = useWorkspace();
  const save = useSaveMeeting(orgId);
  // Valeur optimiste pendant la requête ; ensuite, celle du serveur (rétablie si l'API refuse).
  const [pending, setPending] = useState<boolean | null>(null);
  const active = pending ?? m.active;
  const knob = useRef<HTMLSpanElement>(null);

  const toggle = async (on: boolean) => {
    setPending(on);
    if (!prefersReducedMotion()) gsap.fromTo(knob.current, { scale: 0.9 }, { scale: 1, duration: 0.18, ease: "back.out(1.3)", delay: 0.08 });
    try {
      await save.mutateAsync({ id: m.id, body: { ...meetingInput(m), active: on } });
      toast(t(on ? "activated" : "deactivated"));
    } catch (error) {
      toast(errorMessage(error), "error");
    } finally {
      setPending(null);
    }
  };

  const days = new Intl.ListFormat(intlLocale(), { type: "conjunction" }).format(
    (m.weekdays ?? []).map((d) => new Intl.DateTimeFormat(intlLocale(), { weekday: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 11, 6 + d)))),
  );
  const duration = t("durationValue", { h: Math.floor(m.duration_minutes / 60), m: m.duration_minutes % 60 }).trim();
  const rule = m.on_date ? t("onceRule", { day: shortDay(m.on_date), time: hhmm(m.start_time) }) : t("weeklyRule", { days, time: hhmm(m.start_time), duration });
  const nextDay = m.next_at ? zonedDay(m.next_at, timezone) : null;

  return (
    <li
      className={`mt-card group grid items-center gap-x-4 gap-y-2 rounded-input border border-line p-3 transition-[translate,box-shadow,border-color,opacity] duration-200 hover:-translate-y-0.5 hover:border-(--c-cbd5e1) hover:shadow-[0_6px_18px_-10px_rgb(15_23_42/0.25)] md:grid-cols-[minmax(0,1fr)_auto_auto] ${active ? "" : "bg-surface-2 opacity-60"}`}
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-(--c-eff6ff) text-brand transition-colors group-hover:bg-(--c-dbeafe)">
          <CalendarDays className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink transition-colors group-hover:text-(--c-1d4ed8)">{m.title}</p>
          <p className="flex items-start gap-1.5 text-[13px] text-ink-2">
            <Repeat className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>{rule}</span>
          </p>
          <ul className="mt-1.5 flex flex-wrap gap-1" aria-label={t("reminders")}>
            {(m.reminders ?? []).toSorted((a, b) => b - a).map((r) => (
              <li key={r} className="inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 text-[12px] text-ink-2">
                <Bell className="size-3" aria-hidden />
                {reminderLabel(r)}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="text-[13px]">
        <p className="text-ink-2">{t("nextOccurrence")}</p>
        <p className="flex items-center gap-1.5 font-medium whitespace-nowrap text-ink">
          <CalendarDays className="size-3.5 text-ink-2" aria-hidden />
          {nextDay && m.active ? `${capitalize(shortDay(nextDay))} · ${hhmm(m.start_time)}` : "—"}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {organizer ? (
          <label className="flex cursor-pointer items-center gap-2 text-[13.5px] text-ink-2">
            <span className="relative">
              <input type="checkbox" role="switch" checked={active} onChange={(e) => void toggle(e.target.checked)} className="peer sr-only" aria-label={t("activeLabel", { title: m.title })} />
              <span className="block h-6 w-11 rounded-full bg-(--c-cbd5e1) transition-colors duration-200 peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2" />
              <span ref={knob} className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-[translate,scale,rotate] duration-200 ease-out ${active ? "translate-x-5" : ""}`} />
            </span>
            <span className="min-w-[64px]">{t(active ? "active" : "inactive")}</span>
          </label>
        ) : (
          <span className={`rounded-full px-2.5 py-0.5 text-[12.5px] font-medium ${active ? "bg-(--c-dcfce7) text-success-text" : "bg-surface-2 text-ink-2"}`}>{t(active ? "active" : "inactive")}</span>
        )}
        {organizer && (
          <Button variant="secondary" className="h-9 px-3 active:scale-[0.97]" onClick={onEdit}>
            <Pencil className="size-3.5" aria-hidden />
            {t("edit")}
          </Button>
        )}
      </div>
    </li>
  );
}

/** Récapitulatifs groupés par mois ; un clic déplie le compte rendu complet. */
function Recaps({ recaps, meetings, onEdit }: { recaps: Recap[]; meetings: Meeting[]; onEdit: (r: Recap) => void }) {
  const t = useTranslations("meetings");
  const tc = useTranslations("common");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const meetingTitle = useMemo(() => new Map(meetings.map((m) => [m.id, m.title])), [meetings]);
  const list = recaps.filter((r) => !q.trim() || fold(`${r.title} ${r.summary}`).includes(fold(q.trim())));
  const groups = Map.groupBy(list, (r) => r.held_on.slice(0, 7));
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(q.trim());
  useGSAP(
    () => {
      if (seen.current === q.trim()) return;
      seen.current = q.trim();
      if (!prefersReducedMotion()) gsap.from(".mt-recap", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.03, ease: "power2.out", clearProps: "transform" });
    },
    { scope: box, dependencies: [q.trim()] },
  );

  return (
    <section aria-labelledby="recaps" className="mt-recaps rounded-card border border-line bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="recaps" className="flex items-center gap-2.5 text-[19px] font-bold text-ink">
          <FileText className="size-5" aria-hidden />
          {t("recaps")}
        </h2>
        <label className="relative w-full sm:w-[320px]">
          <span className="sr-only">{t("searchRecaps")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchRecaps")}
            className="h-10 w-full rounded-input border border-line bg-surface pr-9 pl-9 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-2 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-2 hover:text-brand" aria-label={tc("clearSearch")}>
              <X className="size-4" aria-hidden />
            </button>
          )}
        </label>
      </div>
      <div ref={box}>
        {list.length ? (
          [...groups].map(([month, items]) => (
            <div key={month} className="mb-3 last:mb-0">
              <div className="mb-1 flex items-center gap-3">
                <span className="rounded-md bg-surface-2 px-2.5 py-1 text-[14px] font-semibold text-ink">{capitalize(monthLabel(`${month}-01`))}</span>
                <span className="h-px flex-1 bg-line" aria-hidden />
              </div>
              <ul>
                {items.map((r) => (
                  <RecapRow key={r.id} recap={r} meetingTitle={r.meeting_id ? meetingTitle.get(r.meeting_id) : undefined} open={open === r.id} onToggle={() => setOpen((o) => (o === r.id ? null : r.id))} onEdit={() => onEdit(r)} />
                ))}
              </ul>
            </div>
          ))
        ) : (
          <p className="rounded-input border border-dashed border-line px-4 py-8 text-center text-[14px] text-ink-2">{t(recaps.length ? "noRecapMatch" : "noRecaps")}</p>
        )}
      </div>
    </section>
  );
}

function RecapRow({ recap: r, meetingTitle, open, onToggle, onEdit }: { recap: Recap; meetingTitle?: string; open: boolean; onToggle: () => void; onEdit: () => void }) {
  const t = useTranslations("meetings");
  const sourceLabel = useSourceLabel();
  const { orgId, me, isAdmin } = useWorkspace();
  const people = usePeople(orgId);
  const remove = useDeleteRecap(orgId);
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const detail = useRef<HTMLDivElement>(null);
  const chevron = useRef<SVGSVGElement>(null);
  const mine = r.created_by === me.user_id || isAdmin;
  const author = people.name(r.created_by);
  const weekday = new Intl.DateTimeFormat(intlLocale(), { weekday: "short", timeZone: "UTC" }).format(new Date(`${r.held_on}T00:00:00Z`));
  const dayMonth = new Intl.DateTimeFormat(intlLocale(), { day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(`${r.held_on}T00:00:00Z`));

  // Dépliage : hauteur 0 → auto puis cascade des blocs ; repliage inverse (spec 31, § 7).
  const seen = useRef(open);
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      gsap.to(chevron.current, { rotate: open ? 180 : 0, duration: reduce ? 0 : 0.22, ease: "power2.out" });
      if (seen.current === open) return;
      seen.current = open;
      if (!open || !detail.current) return;
      if (reduce) return void gsap.from(detail.current, { autoAlpha: 0, duration: 0.15 });
      gsap.fromTo(detail.current, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.35, ease: "power2.out", clearProps: "height" });
      gsap.from(detail.current.querySelectorAll(".rc-block"), { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.04, delay: 0.07, ease: "power2.out" });
    },
    { dependencies: [open] },
  );

  const del = async () => {
    try {
      await remove.mutateAsync(r.id);
      setConfirming(false);
      toast(t("recapDeleted"));
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  };

  return (
    <li className="mt-recap border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`recap-${r.id}`}
        className="group grid w-full items-center gap-x-4 gap-y-1.5 rounded-input px-1.5 py-3 text-left transition-colors duration-150 hover:bg-surface-2 md:grid-cols-[64px_minmax(0,1.3fr)_auto_minmax(0,1fr)_auto]"
      >
        <span className="w-16 rounded-lg bg-surface-2 py-1 text-center leading-tight group-hover:bg-surface">
          <span className="block text-[12px] text-ink-2">{capitalize(weekday)}</span>
          <span className="block text-[14px] font-bold text-ink">{dayMonth}</span>
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-ink transition-colors group-hover:text-(--c-1d4ed8)">{r.title}</span>
          {meetingTitle && <span className="block truncate text-[12.5px] text-ink-2">{t("meetingOf", { title: meetingTitle })}</span>}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          {r.source && <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-[12px] font-medium text-ink">{sourceLabel(r.source)}</span>}
          <span className="inline-flex items-center gap-1.5 text-[13.5px] text-ink">
            <Avatar name={author} size={24} className="transition-[scale] group-hover:scale-105" />
            {author}
          </span>
        </span>
        <span className="line-clamp-2 text-[13px] text-ink-2">{r.summary}</span>
        <span className="flex items-center gap-3 justify-self-end">
          {r.recording_url && (
            <a
              href={r.recording_url}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 text-[13.5px] font-medium text-brand transition-[translate] hover:translate-x-0.5 hover:underline"
            >
              <Link2 className="size-3.5" aria-hidden />
              {t("recording")}
            </a>
          )}
          <ChevronDown ref={chevron} className="size-4 text-ink-2" aria-hidden />
        </span>
      </button>
      {open && (
        <div ref={detail} id={`recap-${r.id}`} className="overflow-hidden">
          <div className="mx-1.5 mb-4 rounded-input border border-line bg-surface-2 p-4">
            <RecapBody text={r.summary} />
            {mine && (
              <div className="rc-block mt-4 flex gap-2 border-t border-line pt-3">
                <Button variant="secondary" className="h-9 px-3" onClick={onEdit}>
                  <Pencil className="size-3.5" aria-hidden />
                  {t("edit")}
                </Button>
                <Button variant="danger" className="h-9 px-3" onClick={() => setConfirming(true)}>
                  <Trash2 className="size-3.5" aria-hidden />
                  {t("delete")}
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
      {confirming && <ConfirmDialog title={t("deleteTitle")} body={t("deleteBody", { title: r.title })} confirm={t("delete")} loading={remove.isPending} onConfirm={() => void del()} onCancel={() => setConfirming(false)} />}
    </li>
  );
}

/** Compte rendu collé : lignes « Titre : » en intitulés, lignes « - », « • » ou « * » en listes. */
function RecapBody({ text }: { text: string }) {
  const blocks: { kind: "p" | "h" | "ul"; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[-•*]\s+/.exec(line);
    if (bullet) {
      const last = blocks.at(-1);
      if (last?.kind === "ul") last.lines.push(line.slice(bullet[0].length));
      else blocks.push({ kind: "ul", lines: [line.slice(bullet[0].length)] });
    } else blocks.push({ kind: /:\s*$/.test(line) && line.length < 80 ? "h" : "p", lines: [line] });
  }
  return (
    <div className="space-y-2 text-[14px] leading-relaxed text-ink">
      {blocks.map((b, i) =>
        b.kind === "ul" ? (
          <ul key={i} className="rc-block list-disc space-y-0.5 pl-5">
            {b.lines.map((l, j) => (
              <li key={j}>{l}</li>
            ))}
          </ul>
        ) : b.kind === "h" ? (
          <p key={i} className="rc-block pt-1 font-semibold">
            {b.lines[0]}
          </p>
        ) : (
          <p key={i} className="rc-block whitespace-pre-wrap">
            {b.lines[0]}
          </p>
        ),
      )}
    </div>
  );
}

/** Carte « Cette semaine » : réunions et récapitulatifs de la semaine, réunions passées cochées. */
function Week({ meetings, recaps, timezone }: { meetings: Meeting[]; recaps: Recap[]; timezone: string }) {
  const t = useTranslations("meetings");
  const now = useNow();
  const today = todayIn(timezone, new Date(now));
  const monday = mondayOf(today);
  const sunday = addDays(monday, 6);
  const nowTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: timezone }).format(new Date(now));
  const lines = meetings
    .filter((m) => m.active)
    .flatMap((m) => meetingDays(m, monday, sunday).map((day) => ({ m, day })))
    .toSorted((a, b) => `${a.day}${a.m.start_time}`.localeCompare(`${b.day}${b.m.start_time}`));
  const published = recaps.filter((r) => r.held_on >= monday && r.held_on <= sunday).length;

  return (
    <section aria-labelledby="this-week" className="mt-side rounded-card border border-line bg-surface p-4">
      <h2 id="this-week" className="mb-3 flex items-center gap-2.5 text-[18px] font-bold text-ink">
        <BarChart3 className="size-5" aria-hidden />
        {t("thisWeek")}
      </h2>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-input bg-(--c-eff6ff) p-3">
          <CalendarDays className="size-5 text-brand" aria-hidden />
          <p className="mt-2 text-[26px] font-bold text-ink">
            <CountUp value={lines.length} />
          </p>
          <p className="text-[13.5px] text-ink-2">{t("kpiMeetings", { n: lines.length })}</p>
        </div>
        <div className="rounded-input bg-(--c-f0fdf4) p-3">
          <FileText className="size-5 text-success-text" aria-hidden />
          <p className="mt-2 text-[26px] font-bold text-ink">
            <CountUp value={published} />
          </p>
          <p className="text-[13.5px] text-ink-2">{t("kpiRecaps", { n: published })}</p>
        </div>
      </div>
      <ul className="mt-3 divide-y divide-line">
        {lines.map(({ m, day }) => {
          const past = day < today || (day === today && hhmm(m.start_time) <= nowTime);
          return (
            <li key={`${m.id}-${day}`} className="mt-week-line flex items-center gap-3 py-2.5">
              <CalendarDays className="size-4 shrink-0 text-ink-2" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-semibold text-ink">
                  {capitalize(shortDay(day))} · {hhmm(m.start_time)}
                </p>
                <p className="truncate text-[13px] text-ink-2">{m.title}</p>
              </div>
              {past ? <CheckCircle2 className="size-5 text-success-text" aria-label={t("held")} /> : <Circle className="size-5 text-(--c-cbd5e1)" aria-label={t("upcoming")} />}
            </li>
          );
        })}
        {!lines.length && <li className="py-3 text-[13.5px] text-ink-2">{t("noMeetingThisWeek")}</li>}
      </ul>
    </section>
  );
}

/** Calendrier du mois : un point sous chaque jour de réunion active. */
function MonthCalendar({ meetings, timezone }: { meetings: Meeting[]; timezone: string }) {
  const t = useTranslations("meetings");
  const today = todayIn(timezone);
  const [month, setMonth] = useState(today.slice(0, 7));
  const grid = useRef<HTMLDivElement>(null);
  const first = `${month}-01`;
  const last = addDays(`${nextMonth(month)}-01`, -1);
  const marked = new Set(meetings.filter((m) => m.active).flatMap((m) => meetingDays(m, first, last)));
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
  const days: string[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) days.push(d);

  const go = (delta: number) => {
    const target = delta > 0 ? nextMonth(month) : prevMonth(month);
    if (prefersReducedMotion() || !grid.current) return setMonth(target);
    gsap.to(grid.current, { autoAlpha: 0, x: -10 * delta, duration: 0.15, ease: "power2.in", onComplete: () => {
      setMonth(target);
      gsap.fromTo(grid.current, { autoAlpha: 0, x: 10 * delta }, { autoAlpha: 1, x: 0, duration: 0.25, ease: "power2.out" });
    } });
  };

  return (
    <section aria-labelledby="calendar" className="mt-side rounded-card border border-line bg-surface p-4">
      <h2 id="calendar" className="mb-3 flex items-center gap-2.5 text-[18px] font-bold text-ink">
        <CalendarDays className="size-5" aria-hidden />
        {t("calendar")}
      </h2>
      <div className="mb-2 flex items-center justify-between">
        <button type="button" onClick={() => go(-1)} className="rounded-button p-1.5 text-ink-2 hover:bg-surface-2 hover:text-ink" aria-label={t("prevMonth")}>
          <ChevronLeft className="size-5" aria-hidden />
        </button>
        <span className="text-[15px] font-semibold text-ink" aria-live="polite">
          {capitalize(monthLabel(first))}
        </span>
        <button type="button" onClick={() => go(1)} className="rounded-button p-1.5 text-ink-2 hover:bg-surface-2 hover:text-ink" aria-label={t("nextMonth")}>
          <ChevronRight className="size-5" aria-hidden />
        </button>
      </div>
      <div ref={grid}>
        <div className="grid grid-cols-7 text-center text-[12.5px] text-ink-2" aria-hidden>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <span key={d} className="py-1">
              {capitalize(new Intl.DateTimeFormat(intlLocale(), { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2026, 11, 6 + d))).replace(".", ""))}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`lead-${i}`} />
          ))}
          {days.map((d) => (
            <span
              key={d}
              aria-label={marked.has(d) ? t("meetingDay", { day: shortDay(d) }) : undefined}
              className={`mx-auto grid size-9 place-items-center rounded-lg text-[14px] ${d === today ? "bg-(--c-dbeafe) font-bold text-(--c-1d4ed8)" : "text-ink"}`}
            >
              <span className="leading-none">{Number(d.slice(8))}</span>
              <span className={`mt-0.5 size-1.5 rounded-full ${marked.has(d) ? "bg-brand" : "bg-transparent"}`} aria-hidden />
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 flex items-center gap-2 text-[13px] text-ink-2">
        <span className="size-2 rounded-full bg-brand" aria-hidden />
        {t("meetingDays")}
      </p>
    </section>
  );
}

const nextMonth = (m: string) => addDays(`${m}-28`, 7).slice(0, 7);
const prevMonth = (m: string) => addDays(`${m}-01`, -1).slice(0, 7);

function MeetingsSkeleton() {
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_330px]" aria-busy="true">
      <div className="space-y-5">
        <div className="h-16 w-72 animate-pulse rounded-card bg-surface-2" />
        <div className="h-36 animate-pulse rounded-card bg-surface-2" />
        <div className="h-72 animate-pulse rounded-card bg-surface-2" />
      </div>
      <div className="h-96 animate-pulse rounded-card bg-surface-2" />
    </div>
  );
}
