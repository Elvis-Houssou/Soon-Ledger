"use client";

import { ChevronRight, CircleCheck, FileText, Filter, FolderOpen, Inbox, Info, Plus, Search, TriangleAlert, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { errorMessage } from "@/lib/api";
import { ROLES } from "@/features/organizations/queries";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { formatDay, useTasks, type Task } from "@/features/tasks/queries";
import { Link, useRouter } from "@/i18n/navigation";
import { REPORTERS, useBreaches, useRulebook, useSuggestions, type BreachItem, type BreachStatus, type Suggestion } from "../queries";
import { BreachStatusBadge, JustificationDue } from "./bits";
import { ReportPanel, type Prefill } from "./report-panel";

type Tab = "review" | "awaiting" | "closed" | "all";
const TAB_STATUSES: Record<Tab, BreachStatus[] | null> = {
  review: ["under_review"],
  awaiting: ["awaiting_justification"],
  closed: ["decided", "dismissed"],
  all: null,
};
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const inMonth = (iso: string | null, now = new Date()) => {
  if (!iso) return false;
  const d = new Date(iso);
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
};

/** Écran 16 : dossiers de l'équipe, retards suggérés et bilan du mois. */
export function AccountabilityPage() {
  const ta = useTranslations("accountability");
  const tc = useTranslations("common");
  const { orgId, membership } = useWorkspace();
  const canReport = membership.roles.some((r) => REPORTERS.includes(r));
  const breaches = useBreaches(orgId);
  const suggestions = useSuggestions(orgId, canReport);
  const tasks = useTasks(orgId);
  const people = usePeople(orgId);
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("review");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("all");
  const [panel, setPanel] = useState<Prefill | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [handled, setHandled] = useState<string | null>(null);

  const list = useMemo(() => breaches.data ?? [], [breaches.data]);
  const byTask = useMemo(() => new Map((tasks.data ?? []).map((t) => [t.id, t])), [tasks.data]);
  const categories = [...new Set(list.map((b) => b.rule.category))];
  const count = (t: Tab) => list.filter((b) => TAB_STATUSES[t]?.includes(b.status) ?? true).length;
  const shown = list.filter((b) => {
    if (!(TAB_STATUSES[tab]?.includes(b.status) ?? true)) return false;
    if (category !== "all" && b.rule.category !== category) return false;
    const needle = fold(q.trim());
    return !needle || fold(people.name(b.person_id)).includes(needle) || fold(b.rule.name).includes(needle);
  });
  const ready = !!breaches.data;

  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".a-title", { autoAlpha: 0, y: 14, duration: 0.4 }, 0.13)
        .from(".a-sub", { autoAlpha: 0, y: 8, duration: 0.3, ease: "power2.out" }, 0.2)
        .from(".a-cta", { autoAlpha: 0, scale: 0.96, duration: 0.3, ease: "back.out(1.3)" }, 0.24)
        .from(".a-tab", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.04, ease: "power2.out" }, 0.28)
        .from(".a-indicator", { scaleX: 0, duration: 0.35 }, 0.42)
        .from(".a-filter", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.05, ease: "power2.out", clearProps: "transform" }, 0.34)
        .from(".a-table", { autoAlpha: 0, y: 12, duration: 0.4 }, 0.4)
        .from(".a-side", { autoAlpha: 0, x: 14, duration: 0.4, stagger: 0.1 }, 0.45);
    },
    { scope: root, dependencies: [ready] },
  );

  useLayoutEffect(() => {
    const target = root.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    const bar = root.current?.querySelector(".a-indicator");
    if (target && bar) gsap.to(bar, { x: target.offsetLeft, width: target.offsetWidth, duration: prefersReducedMotion() ? 0 : 0.35, ease: "power3.inOut" });
  }, [tab, ready, list.length]);

  if (breaches.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(breaches.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => breaches.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!ready) return <AccountabilitySkeleton />;

  const tabs: Tab[] = ["review", "awaiting", "closed", "all"];
  return (
    <div ref={root} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="a-title text-[30px] font-bold tracking-[-0.02em] text-ink">{ta("title")}</h1>
            <p className="a-sub mt-1 text-[15.5px] text-ink-2">{ta("subtitle")}</p>
          </div>
          {canReport && (
            <Button className="a-cta active:scale-[0.97]" onClick={() => setPanel({})}>
              <Plus className="size-4" aria-hidden />
              {ta("report")}
            </Button>
          )}
        </div>

        <div role="tablist" aria-label={ta("title")} className="relative mt-5 flex gap-6 overflow-x-auto border-b border-line">
          {tabs.map((key) => {
            const n = key === "all" ? 0 : count(key);
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                data-tab={key}
                onClick={() => setTab(key)}
                className={`a-tab flex shrink-0 items-center gap-2 px-1 pb-2.5 text-[15.5px] transition-colors duration-200 ${tab === key ? "font-semibold text-brand" : "text-ink-2 hover:text-ink"}`}
              >
                {ta(`tabs.${key}`)}
                {!!n && <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[13px] font-semibold ${tab === key ? "bg-(--c-dbeafe) text-(--c-1d4ed8)" : "bg-surface-2 text-ink-2"}`}>{n}</span>}
              </button>
            );
          })}
          <span className="a-indicator absolute bottom-0 left-0 h-[3px] w-0 origin-left rounded-full bg-brand" aria-hidden />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <label className="a-filter relative">
            <span className="sr-only">{ta("searchLabel")}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={ta("searchPlaceholder")}
              className="h-10 w-full rounded-input border border-line bg-surface pr-9 pl-9 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-2 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-2 hover:text-brand" aria-label={tc("clearSearch")}>
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>
          <SelectMenu
            className="a-filter"
            label={ta("category")}
            prefix={ta("category")}
            icon={<Filter className="size-4 text-ink-2" aria-hidden />}
            value={category}
            options={[{ value: "all", label: tc("allFem") }, ...categories.map((c) => ({ value: c, label: c }))]}
            onChange={setCategory}
          />
        </div>

        <BreachTable key={tab} rows={shown} byTask={byTask} people={people} fresh={fresh} filtered={!!q || category !== "all"} />
      </div>

      <div className="space-y-5">
        {canReport && (
          <SuggestionsCard
            items={suggestions.data ?? []}
            byTask={byTask}
            people={people}
            handled={handled}
            onOpen={(s, task, facts) => setPanel({ personId: s.person_id, taskId: s.task_id, ruleId: s.rule_id ?? undefined, facts: task ? facts : undefined })}
          />
        )}
        <MonthCard breaches={list} />
      </div>

      {panel && (
        <ReportPanel
          prefill={panel}
          onClose={() => setPanel(null)}
          onCreated={(b) => {
            setFresh(b.id);
            setTab(b.status === "awaiting_justification" ? "awaiting" : "review");
            if (b.task_id) setHandled(b.task_id);
          }}
        />
      )}
    </div>
  );
}

type People = ReturnType<typeof usePeople>;

function roleOf(people: People, id: string, tl: (k: string) => string) {
  const roles = people.members.find((m) => m.user_id === id)?.roles ?? [];
  const main = ROLES.find((r) => roles.includes(r));
  return main ? tl(`role.${main}`) : "";
}

function BreachTable({ rows, byTask, people, fresh, filtered }: { rows: BreachItem[]; byTask: Map<string, Task>; people: People; fresh: string | null; filtered: boolean }) {
  const ta = useTranslations("accountability");
  const tl = useTranslations("labels");
  const { slug } = useWorkspace();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);

  // Lignes en cascade ; un dossier qui vient d'être ouvert s'éclaire brièvement (spec 18, arrivée dans la liste).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".a-row", { autoAlpha: 0, y: 10, duration: 0.32, stagger: 0.045, ease: "power2.out", delay: 0.05, clearProps: "transform" });
      gsap.from(".a-row .avatar", { scale: 0.85, duration: 0.3, stagger: 0.045, ease: "back.out(1.3)", delay: 0.1 });
      if (fresh) gsap.fromTo(`[data-row="${fresh}"]`, { backgroundColor: "#DBEAFE" }, { backgroundColor: "rgba(255,255,255,0)", duration: 1.2, delay: 0.3, ease: "power2.out" });
    },
    { scope: root, dependencies: [rows.length, fresh] },
  );

  if (!rows.length) return <Empty filtered={filtered} />;
  const cols = ["person", "rule", "task", "occurred", "due", "status", "decisions"] as const;
  return (
    <div ref={root} className="a-table mt-4 overflow-x-auto rounded-card border border-line bg-surface shadow-[0_1px_2px_rgb(15_23_42/0.04)]">
      <table className="w-full min-w-[860px] text-left text-[14px]">
        <thead>
          <tr className="border-b border-line text-[13px] text-ink-2">
            {cols.map((c) => (
              <th key={c} scope="col" className="px-4 py-3 font-medium">
                {ta(`cols.${c}`)}
              </th>
            ))}
            <th className="w-10" aria-hidden />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((b) => {
            const name = people.name(b.person_id);
            const task = b.task_id ? byTask.get(b.task_id) : undefined;
            const href = `/${slug}/accountability/${b.id}`;
            return (
              <tr
                key={b.id}
                data-row={b.id}
                onClick={(e) => !(e.target as HTMLElement).closest("a") && router.push(href)}
                className="a-row group cursor-pointer align-middle transition-colors duration-150 hover:bg-(--c-f8fbff)"
              >
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2.5">
                    <Avatar name={name} size={36} className="group-hover:scale-[1.04]" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{name}</span>
                      <span className="block text-[12.5px] text-ink-2">{roleOf(people, b.person_id, tl)}</span>
                    </span>
                  </span>
                </td>
                <td className="max-w-[240px] px-4 py-3">
                  <Link href={href} className="line-clamp-2 font-medium text-ink outline-none hover:text-brand focus-visible:text-brand" aria-label={ta("open", { name })}>
                    {b.rule.name}
                  </Link>
                  <span className="mt-1 inline-block rounded-md bg-surface-2 px-2 py-0.5 text-[12px] text-ink-2">{b.rule.category}</span>
                </td>
                <td className="max-w-[180px] px-4 py-3">
                  {task ? (
                    <Link href={`/${slug}/tasks/${task.id}`} className="line-clamp-2 text-brand hover:underline">
                      {task.title}
                    </Link>
                  ) : (
                    <span className="text-ink-3">—</span>
                  )}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-ink">{formatDay(b.occurred_at.slice(0, 10))}</td>
                <td className="px-4 py-3">
                  <JustificationDue due={b.justification_due_at} status={b.status} />
                </td>
                <td className="px-4 py-3">
                  <BreachStatusBadge status={b.status} />
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-ink-2">{ta("decisions", { count: b.decisions_count })}</td>
                <td className="pr-3">
                  <ChevronRight className="size-4 text-ink-3 transition-[translate,scale,rotate] duration-150 group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SuggestionsCard({
  items,
  byTask,
  people,
  handled,
  onOpen,
}: {
  items: Suggestion[];
  byTask: Map<string, Task>;
  people: People;
  handled: string | null;
  onOpen: (s: Suggestion, task: Task | undefined, facts: string) => void;
}) {
  const ta = useTranslations("accountability.suggestions");
  const { orgId } = useWorkspace();
  const rules = new Map((useRulebook(orgId).data?.current?.rules ?? []).map((r) => [r.id, r]));
  const root = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const shown = items.filter((s) => !hidden.has(s.task_id));

  // Suggestion traitée : elle sort, les suivantes remontent (Flip).
  useGSAP(
    () => {
      if (!handled) return;
      const el = root.current?.querySelector(`[data-sug="${handled}"]`);
      const hide = () => {
        const state = Flip.getState(root.current!.querySelectorAll(".s-item"));
        setHidden((h) => new Set(h).add(handled));
        requestAnimationFrame(() => Flip.from(state, { duration: 0.4, ease: "power3.inOut", targets: root.current!.querySelectorAll(".s-item") }));
      };
      if (!el || prefersReducedMotion()) return setHidden((h) => new Set(h).add(handled));
      gsap.to(el, { autoAlpha: 0, x: 16, duration: 0.25, ease: "power2.in", onComplete: hide });
    },
    { scope: root, dependencies: [handled] },
  );

  return (
    <section ref={root} className="a-side rounded-card border border-line bg-surface p-5" aria-labelledby="sug-title">
      <h2 id="sug-title" className="text-[19px] font-semibold text-ink">
        {ta("title")}
      </h2>
      <p className="mt-0.5 text-[13.5px] text-ink-2">{ta("subtitle")}</p>
      {shown.length ? (
        <ul className="mt-3 divide-y divide-line">
          {shown.map((s) => {
            const task = byTask.get(s.task_id);
            const rule = s.rule_id ? rules.get(s.rule_id) : undefined;
            const facts = task ? ta("facts", { task: task.title, due: formatDay(s.due_date), days: s.days_late }) : "";
            return (
              <li key={s.task_id} data-sug={s.task_id} className="s-item flex gap-3 py-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-(--c-eff6ff) text-brand">
                  <FileText className="size-[18px]" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[14.5px] font-semibold text-ink">{task?.title ?? "—"}</p>
                  <p className="text-[13.5px] text-ink-2">{people.name(s.person_id)}</p>
                  <span className="mt-1 inline-flex h-6 items-center rounded-md bg-(--c-fef3c7) px-2 text-[12.5px] font-medium text-(--c-92400e)">{ta("late", { count: s.days_late })}</span>
                  <p className="mt-1 text-[12.5px] text-ink-2">{rule ? ta("rule", { rule: rule.name }) : ta("noRule")}</p>
                </div>
                <Button variant="secondary" className="h-auto shrink-0 self-start px-3 py-1.5 text-[13px] leading-tight active:scale-[0.97]" onClick={() => onOpen(s, task, facts)}>
                  {ta("open")}
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 flex items-center gap-2 text-[14px] text-ink-2">
          <CircleCheck className="size-4 text-success" aria-hidden />
          {ta("empty")}
        </p>
      )}
      <p className="mt-3 flex items-start gap-2 rounded-input bg-(--c-eff6ff) p-3 text-[13px] text-(--c-1e3a8a)">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        {ta("note")}
      </p>
    </section>
  );
}

function MonthCard({ breaches }: { breaches: BreachItem[] }) {
  const ta = useTranslations("accountability.month");
  const closed = breaches.filter((b) => inMonth(b.closed_at));
  const stats = [
    { label: ta("opened"), value: breaches.filter((b) => inMonth(b.created_at)).length, icon: FolderOpen, tint: "bg-(--c-eff6ff) text-brand" },
    { label: ta("warnings"), value: closed.filter((b) => b.outcome === "warning").length, icon: TriangleAlert, tint: "bg-(--c-fffbeb) text-warning-text" },
    { label: ta("noAction"), value: closed.filter((b) => b.status === "dismissed" || b.outcome === "none").length, icon: CircleCheck, tint: "bg-surface-2 text-ink-2" },
  ];
  return (
    <section className="a-side rounded-card border border-line bg-surface p-5" aria-labelledby="month-title">
      <h2 id="month-title" className="text-[19px] font-semibold text-ink">
        {ta("title")}
      </h2>
      <ul className="mt-3 grid grid-cols-3 gap-2.5">
        {stats.map(({ label, value, icon: Icon, tint }) => (
          <li key={label} className={`rounded-card p-3 ${tint}`}>
            <Icon className="size-5" aria-hidden />
            <span className="mt-2 block text-[26px] leading-none font-bold text-ink tabular-nums">
              <CountUp value={value} />
            </span>
            <span className="mt-1 block text-[12.5px] leading-tight text-ink-2">{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Empty({ filtered }: { filtered: boolean }) {
  const ta = useTranslations("accountability.empty");
  const box = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.timeline().from(box.current, { autoAlpha: 0, y: 12, duration: 0.35 }).from(".e-icon", { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: "back.out(1.2)" }, 0.05);
    },
    { scope: box },
  );
  return (
    <div ref={box} className="mt-4 rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center">
      <span className="e-icon mx-auto grid size-12 place-items-center rounded-full bg-(--c-eff6ff) text-brand">
        <Inbox className="size-6" aria-hidden />
      </span>
      <p className="mt-3 text-[16px] font-semibold text-ink">{ta(filtered ? "filteredTitle" : "title")}</p>
      <p className="mt-1 text-[14px] text-ink-2">{ta(filtered ? "filteredDetail" : "detail")}</p>
    </div>
  );
}

function AccountabilitySkeleton() {
  const ta = useTranslations("accountability");
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]" aria-busy="true" aria-label={ta("loading")}>
      <div>
        <span className="sl-shimmer block h-9 w-64 rounded" />
        <span className="sl-shimmer mt-2 block h-5 w-[55%] rounded" />
        <span className="sl-shimmer mt-6 block h-8 w-[65%] rounded" />
        <span className="sl-shimmer mt-4 block h-10 w-full rounded-input" />
        <div className="mt-4 space-y-px overflow-hidden rounded-card border border-line bg-surface">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 p-3.5">
              <span className="sl-shimmer size-9 shrink-0 rounded-full" />
              <span className="sl-shimmer h-4 w-32 rounded" />
              <span className="sl-shimmer h-4 flex-1 rounded" />
              <span className="sl-shimmer h-6 w-24 rounded-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-5">
        <span className="sl-shimmer block h-64 rounded-card" />
        <span className="sl-shimmer block h-36 rounded-card" />
      </div>
    </div>
  );
}
