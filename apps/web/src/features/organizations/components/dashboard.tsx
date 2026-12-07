"use client";

import { AlertOctagon, ArrowRight, CalendarClock, CheckCircle2, ClipboardCheck, FolderOpen, ListTodo, MessageSquareWarning, Wallet, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { BreachStatusBadge } from "@/features/accountability/components/bits";
import { useBreaches, type BreachItem } from "@/features/accountability/queries";
import { useMoney } from "@/features/finance/components/bits";
import { TREASURERS, sumLines, useFinanceSettings, useMonth } from "@/features/finance/queries";
import { useReviewBoard } from "@/features/proofs/queries";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { isoDay, relativeDay, relativeTime, useTasks, type Task } from "@/features/tasks/queries";
import { intlLocale } from "@/i18n/client-locale";
import { Link } from "@/i18n/navigation";

const MANAGERS = ["admin", "decider", "manager"];
const DONE = new Set(["validated", "cancelled"]);
const OPEN_BREACH = new Set(["awaiting_justification", "under_review"]);

/** Part des tâches validées au plus tard à leur échéance (null sans tâche validée). */
export function onTimeRate(tasks: Task[]): number | null {
  const validated = tasks.filter((t) => t.status === "validated" && t.validated_at);
  if (!validated.length) return null;
  return Math.round((validated.filter((t) => isoDay(new Date(t.validated_at!)) <= t.due_date).length / validated.length) * 100);
}

/** Taux de respect des délais sur les 8 dernières semaines glissantes, de la plus ancienne à l'actuelle. */
function weeklyOnTime(tasks: Task[], now = new Date()): { start: Date; rate: number | null }[] {
  return Array.from({ length: 8 }, (_, i) => {
    const start = new Date(now);
    start.setDate(now.getDate() - (8 - i) * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    const week = tasks.filter((t) => t.validated_at && new Date(t.validated_at) > start && new Date(t.validated_at) <= end);
    return { start, rate: onTimeRate(week) };
  });
}

/** Écrans 24 (collaborateur) et 25 (manager, décideur, admin) : composés à partir des listes existantes. */
export function Dashboard({ header }: { header: ReactNode }) {
  const t = useTranslations("dashboard");
  const { me, orgId, membership } = useWorkspace();
  const tasks = useTasks(orgId);
  const breaches = useBreaches(orgId);
  const isManager = membership.roles.some((r) => MANAGERS.includes(r));
  const root = useRef<HTMLDivElement>(null);
  const ready = !!tasks.data && !!breaches.data;

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".d-kpi", { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.06 }, 0.1)
        .from(".d-block", { autoAlpha: 0, y: 10, duration: 0.35, stagger: 0.08 }, 0.25)
        .from(".d-row", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.03 }, 0.35)
        .from(".d-day", { autoAlpha: 0, scale: 0.9, duration: 0.25, stagger: 0.04 }, 0.4)
        .from(".d-bar", { scaleY: 0, transformOrigin: "bottom", duration: 0.4, stagger: 0.05, ease: "power2.out" }, 0.45);
    },
    { scope: root, dependencies: [ready] },
  );

  if (!ready) return <DashboardSkeleton header={header} />;
  const all = tasks.data!;
  const mine = all.filter((t) => t.assignee_id === me.user_id);
  const myBreaches = breaches.data!.filter((b) => b.person_id === me.user_id && OPEN_BREACH.has(b.status));

  return (
    <div ref={root}>
      {header}
      {isManager ? <TeamView tasks={all} breaches={breaches.data!} /> : <PersonalKpis mine={mine} breaches={myBreaches.length} />}
      {isManager && <h2 className="d-block mt-10 text-[20px] font-semibold text-ink">{t("myWork")}</h2>}
      <PersonalBlocks mine={mine} breaches={myBreaches} />
    </div>
  );
}

function Kpi({ icon: Icon, label, value, tone, format }: { icon: LucideIcon; label: string; value: number; tone: string; format?: (n: number) => string }) {
  return (
    <li className="d-kpi rounded-card border border-line bg-surface p-4 shadow-card">
      <p className="flex items-center gap-2 text-[13.5px] font-medium text-ink-2">
        <span className={`flex size-8 items-center justify-center rounded-input ${tone}`} aria-hidden>
          <Icon className="size-4" />
        </span>
        {label}
      </p>
      <CountUp value={value} format={format} className="mt-3 block text-[28px] leading-none font-semibold tracking-[-0.02em] text-ink" />
    </li>
  );
}

function PersonalKpis({ mine, breaches }: { mine: Task[]; breaches: number }) {
  const t = useTranslations("dashboard.kpi");
  const open = mine.filter((x) => !DONE.has(x.status));
  const rate = onTimeRate(mine);
  return (
    <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Kpi icon={ListTodo} tone="bg-(--c-eff6ff) text-brand" label={t("open")} value={open.length} />
      <Kpi icon={CalendarClock} tone="bg-(--c-fef2f2) text-danger-text" label={t("overdue")} value={open.filter((x) => x.is_overdue).length} />
      <Kpi icon={FolderOpen} tone="bg-(--c-fffbeb) text-warning-text" label={t("myBreaches")} value={breaches} />
      <li className="d-kpi flex items-center gap-4 rounded-card border border-line bg-surface p-4 shadow-card">
        <Ring value={rate} />
        <div>
          <p className="text-[13.5px] font-medium text-ink-2">{t("engagement")}</p>
          <p className="mt-1 text-[12.5px] text-ink-3">{rate === null ? t("noValidated") : t("engagementHint")}</p>
        </div>
      </li>
    </ul>
  );
}

/** Anneau de respect des délais : le trait se dessine jusqu'à la valeur (spec 24). */
export function Ring({ value }: { value: number | null }) {
  const arc = useRef<SVGCircleElement>(null);
  const c = 2 * Math.PI * 26;
  const target = c * (1 - (value ?? 0) / 100);
  useGSAP(
    () => {
      if (!arc.current || prefersReducedMotion()) return;
      gsap.fromTo(arc.current, { strokeDashoffset: c }, { strokeDashoffset: target, duration: 0.8, delay: 0.2, ease: "power2.out" });
    },
    { dependencies: [target] },
  );
  return (
    <span className="relative flex size-16 shrink-0 items-center justify-center">
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r="26" fill="none" strokeWidth="6" className="stroke-surface-2" />
        <circle ref={arc} cx="32" cy="32" r="26" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-success" strokeDasharray={c} strokeDashoffset={target} />
      </svg>
      <span className="text-[15px] font-semibold text-ink tabular-nums">{value === null ? "—" : `${value} %`}</span>
    </span>
  );
}

type Tab = "todo" | "overdue" | "review";

function PersonalBlocks({ mine, breaches }: { mine: Task[]; breaches: BreachItem[] }) {
  const t = useTranslations("dashboard");
  const { slug } = useWorkspace();
  const [tab, setTab] = useState<Tab>("todo");
  const open = mine.filter((x) => !DONE.has(x.status));
  const byTab: Record<Tab, Task[]> = {
    todo: open.filter((x) => ["todo", "in_progress", "blocked"].includes(x.status)),
    overdue: open.filter((x) => x.is_overdue),
    review: open.filter((x) => x.status === "submitted"),
  };
  const corrections = open.filter((x) => x.status === "changes_requested");
  const sorted = [...byTab[tab]].sort((a, b) => a.due_date.localeCompare(b.due_date));

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Block title={t("myTasks")} link={{ href: `/${slug}/tasks`, label: t("allTasks") }}>
        <div role="tablist" className="-mt-1 mb-2 flex gap-5 border-b border-line">
          {(Object.keys(byTab) as Tab[]).map((k) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`-mb-px border-b-2 pb-2 text-[13.5px] font-medium transition-colors ${tab === k ? "border-brand text-ink" : "border-transparent text-ink-2 hover:text-ink"}`}
            >
              {t(`tabs.${k}`, { n: byTab[k].length })}
            </button>
          ))}
        </div>
        <TaskRows tasks={sorted.slice(0, 6)} empty={t("emptyTasks")} />
      </Block>

      <div className="grid content-start gap-6">
        <Block title={t("corrections")} icon={MessageSquareWarning}>
          <TaskRows tasks={corrections.slice(0, 4)} empty={t("emptyCorrections")} accent />
        </Block>
        <Block title={t("myCases")} link={{ href: `/${slug}/accountability`, label: t("allCases") }}>
          <BreachRows breaches={breaches.slice(0, 4)} empty={t("emptyCases")} />
        </Block>
      </div>

      <Block title={t("upcoming")} className="lg:col-span-2">
        <WeekStrip tasks={open} />
      </Block>
    </div>
  );
}

function Block({ title, icon: Icon, link, className = "", children }: { title: string; icon?: LucideIcon; link?: { href: string; label: string }; className?: string; children: ReactNode }) {
  return (
    <section className={`d-block rounded-card border border-line bg-surface p-5 shadow-card ${className}`}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h3 className="flex items-center gap-2 text-[16px] font-semibold text-ink">
          {Icon && <Icon className="size-4.5 text-ink-2" aria-hidden />}
          {title}
        </h3>
        {link && (
          <Link href={link.href} className="text-[13.5px] font-medium text-brand hover:underline">
            {link.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="d-row py-6 text-center text-[13.5px] text-ink-2">{children}</p>;
}

function TaskRows({ tasks, empty, accent, showAssignee }: { tasks: Task[]; empty: string; accent?: boolean; showAssignee?: boolean }) {
  const { slug, orgId } = useWorkspace();
  const people = usePeople(orgId);
  const td = useTranslations("dashboard");
  if (!tasks.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="divide-y divide-line">
      {tasks.map((task) => (
        <li key={task.id} className="d-row">
          <Link href={`/${slug}/tasks/${task.id}`} className={`group flex items-center gap-3 rounded-input px-2 py-2.5 hover:bg-surface-2 ${accent ? "border-l-2 border-warning" : ""}`}>
            {showAssignee && <Avatar name={people.name(task.assignee_id)} size={26} />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-medium text-ink">{task.title}</span>
              <span className={`block text-[12.5px] ${task.is_overdue ? "text-danger-text" : "text-ink-2"}`}>
                {showAssignee ? `${people.name(task.assignee_id)} · ` : ""}
                {task.open_blocker ? td("blocked", { reason: task.open_blocker.reason }) : relativeDay(task.due_date)}
              </span>
            </span>
            <ArrowRight className="size-4 text-ink-3 transition-[translate,scale,rotate] group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function BreachRows({ breaches, empty, showPerson }: { breaches: BreachItem[]; empty: string; showPerson?: boolean }) {
  const { slug, orgId } = useWorkspace();
  const people = usePeople(orgId);
  const td = useTranslations("dashboard");
  if (!breaches.length) return <Empty>{empty}</Empty>;
  return (
    <ul className="divide-y divide-line">
      {breaches.map((b) => (
        <li key={b.id} className="d-row">
          <Link href={`/${slug}/accountability/${b.id}`} className="flex items-center gap-3 rounded-input px-2 py-2.5 hover:bg-surface-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[14px] font-medium text-ink">{b.rule.name}</span>
              <span className="block text-[12.5px] text-ink-2">
                {showPerson ? `${people.name(b.person_id)} · ` : ""}
                {b.status === "awaiting_justification" ? td("justifyBy", { when: relativeTime(b.justification_due_at) }) : td("justifications", { n: b.justifications_count })}
              </span>
            </span>
            <BreachStatusBadge status={b.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Les 7 prochains jours et le nombre de mes tâches ouvertes à rendre chaque jour. */
function WeekStrip({ tasks }: { tasks: Task[] }) {
  const t = useTranslations("dashboard");
  const fmt = new Intl.DateTimeFormat(intlLocale(), { weekday: "short", day: "numeric" });
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return { d, n: tasks.filter((x) => x.due_date === isoDay(d)).length };
  });
  return (
    <ol className="grid grid-cols-7 gap-2">
      {days.map(({ d, n }, i) => (
        <li key={i} className={`d-day rounded-input border px-2 py-3 text-center ${i === 0 ? "border-brand bg-(--c-eff6ff)" : "border-line"}`}>
          <span className="block text-[12px] text-ink-2 first-letter:uppercase">{fmt.format(d)}</span>
          <span className={`mt-1 block text-[20px] font-semibold tabular-nums ${n ? "text-ink" : "text-ink-3"}`}>{n}</span>
          <span className="sr-only">{t("dueCount", { n })}</span>
        </li>
      ))}
    </ol>
  );
}

function TeamView({ tasks, breaches }: { tasks: Task[]; breaches: BreachItem[] }) {
  const t = useTranslations("dashboard");
  const tk = useTranslations("dashboard.kpi");
  const { slug, orgId, membership } = useWorkspace();
  const board = useReviewBoard(orgId);
  const open = tasks.filter((x) => !DONE.has(x.status));
  const byId = new Map(tasks.map((x) => [x.id, x]));
  const toReview = (board.data?.to_review ?? []).map((q) => byId.get(q.task_id)).filter((x): x is Task => !!x);
  const blocked = open.filter((x) => x.open_blocker);
  const openBreaches = breaches.filter((b) => OPEN_BREACH.has(b.status));
  const rate = onTimeRate(tasks);
  const isTreasurer = membership.roles.some((r) => TREASURERS.includes(r));
  const pct = (n: number) => `${n} %`;

  return (
    <>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Kpi icon={ListTodo} tone="bg-(--c-eff6ff) text-brand" label={tk("teamOpen")} value={open.length} />
        <Kpi icon={CalendarClock} tone="bg-(--c-fef2f2) text-danger-text" label={tk("overdue")} value={open.filter((x) => x.is_overdue).length} />
        <Kpi icon={ClipboardCheck} tone="bg-(--c-eff6ff) text-brand" label={tk("toReview")} value={toReview.length} />
        <Kpi icon={FolderOpen} tone="bg-(--c-fffbeb) text-warning-text" label={tk("openBreaches")} value={openBreaches.length} />
        <Kpi icon={CheckCircle2} tone="bg-(--c-ecfdf5) text-success-text" label={tk("onTime")} value={rate ?? 0} format={rate === null ? () => "—" : pct} />
      </ul>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Block title={t("pendingReviews")} link={{ href: `/${slug}/reviews`, label: t("allReviews") }}>
          <TaskRows tasks={toReview.slice(0, 5)} empty={t("emptyReviews")} showAssignee />
        </Block>
        <Block title={t("blockers")} icon={AlertOctagon}>
          <TaskRows tasks={blocked.slice(0, 5)} empty={t("emptyBlockers")} showAssignee />
        </Block>
        <Block title={t("casesToReview")} link={{ href: `/${slug}/accountability`, label: t("allCases") }}>
          <BreachRows breaches={openBreaches.slice(0, 5)} empty={t("emptyCasesTeam")} showPerson />
        </Block>
        <Block title={t("onTimeTitle")}>
          <OnTimeBars tasks={tasks} />
        </Block>
        {isTreasurer && <FinanceCard />}
      </div>
    </>
  );
}

function OnTimeBars({ tasks }: { tasks: Task[] }) {
  const t = useTranslations("dashboard");
  const weeks = weeklyOnTime(tasks);
  const fmt = new Intl.DateTimeFormat(intlLocale(), { day: "numeric", month: "short" });
  return (
    <>
      <ol className="flex h-36 items-end gap-2" aria-label={t("onTimeTitle")}>
        {weeks.map((w, i) => (
          <li key={i} className="group flex h-full flex-1 flex-col items-center justify-end gap-1" title={t("weekRate", { week: fmt.format(w.start), rate: w.rate === null ? "—" : `${w.rate} %` })}>
            <span className="text-[11.5px] text-ink-2 tabular-nums opacity-0 transition-opacity group-hover:opacity-100">{w.rate === null ? "—" : `${w.rate} %`}</span>
            <span
              className={`d-bar w-full rounded-t-[4px] ${w.rate === null ? "bg-surface-2" : w.rate >= 80 ? "bg-success" : w.rate >= 50 ? "bg-warning" : "bg-danger"}`}
              style={{ height: `${Math.max(w.rate ?? 0, 4)}%` }}
            />
            <span className="sr-only">{t("weekRate", { week: fmt.format(w.start), rate: w.rate === null ? "—" : `${w.rate} %` })}</span>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-[12.5px] text-ink-2">{t("onTimeHint")}</p>
    </>
  );
}

function FinanceCard() {
  const t = useTranslations("dashboard");
  const { orgId, slug } = useWorkspace();
  const money = useMoney();
  const settings = useFinanceSettings(orgId);
  const month = useMonth(orgId, isoDay(new Date()).slice(0, 7), !!settings.data?.enabled);
  if (!settings.data?.enabled || !month.data) return null;
  const lines = month.data.lines;
  return (
    <Block title={t("finance")} icon={Wallet} link={{ href: `/${slug}/finance`, label: t("openFinance") }} className="lg:col-span-2">
      <dl className="grid gap-4 sm:grid-cols-3">
        {(
          [
            ["booked", sumLines(lines, "booked")],
            ["recovered", sumLines(lines, "recovered")],
            ["debt", sumLines(lines, "debt_end")],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="d-row">
            <dt className="text-[13px] text-ink-2">{t(`financeKpi.${k}`)}</dt>
            <dd className="mt-1 text-[22px] font-semibold text-ink">
              <CountUp value={v} format={money} />
            </dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

function DashboardSkeleton({ header }: { header: ReactNode }) {
  const t = useTranslations("dashboard");
  return (
    <div aria-busy="true" aria-label={t("loading")}>
      {header}
      <div className="mt-6 grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="sl-shimmer block h-[104px] rounded-card" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <span className="sl-shimmer block h-72 rounded-card" />
        <span className="sl-shimmer block h-72 rounded-card" />
      </div>
    </div>
  );
}
