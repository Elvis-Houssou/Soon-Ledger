"use client";

import { CalendarDays, CircleDot, Columns2, Folder, List, Plus, Search, Users, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { Segmented } from "@/components/ui/segmented";
import { errorMessage } from "@/lib/api";
import { DUE_GROUPS, STATUSES, dueGroup, useProjects, useTasks, type Task, type TaskStatus } from "../queries";
import { usePeople } from "./bits";
import { CreateTaskPanel } from "./create-task-panel";
import { TaskKanban } from "./task-kanban";
import { TaskList } from "./task-list";
import { usePathname, useRouter } from "@/i18n/navigation";

type View = "list" | "kanban";
type Tab = "mine" | "team" | "overdue" | "all";
export type Filters = { project: string; assignee: string; status: string; due: string; q: string };
const NO_FILTERS: Filters = { project: "all", assignee: "all", status: "all", due: "all", q: "" };

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function TasksPage() {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  const tl = useTranslations("labels");
  const { orgId, me } = useWorkspace();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const tasks = useTasks(orgId);
  const projects = useProjects(orgId);
  const people = usePeople(orgId);
  const root = useRef<HTMLDivElement>(null);

  const view: View = params.get("vue") === "kanban" ? "kanban" : "list";
  const [tab, setTab] = useState<Tab>("all");
  // Arrivée depuis une carte projet (?projet=…) : la liste s'ouvre filtrée sur ce projet.
  const [filters, setFilters] = useState<Filters>(() => ({ ...NO_FILTERS, project: params.get("projet") ?? "all" }));
  const [creating, setCreating] = useState<{ status?: TaskStatus } | null>(null);
  const setFilter = (key: keyof Filters, value: string) => setFilters((f) => ({ ...f, [key]: value }));

  const setView = (v: View) => router.replace(v === "kanban" ? `${pathname}?vue=kanban` : pathname, { scroll: false });

  const all = useMemo(() => tasks.data ?? [], [tasks.data]);
  const overdueCount = all.filter((x) => x.is_overdue).length;
  const visible = useMemo(() => {
    const q = fold(filters.q.trim());
    return all.filter((x: Task) => {
      if (tab === "mine" && x.assignee_id !== me.user_id) return false;
      if (tab === "team" && !(x.assigned_by === me.user_id && x.assignee_id !== me.user_id)) return false;
      if (tab === "overdue" && !x.is_overdue) return false;
      if (filters.status === "all" ? x.status === "cancelled" : x.status !== filters.status) return false;
      if (filters.project !== "all" && (x.project_id ?? "none") !== filters.project) return false;
      if (filters.assignee !== "all" && x.assignee_id !== filters.assignee) return false;
      if (filters.due !== "all" && dueGroup(x) !== filters.due) return false;
      return !q || fold(x.title).includes(q);
    });
  }, [all, tab, filters, me.user_id]);
  const filtered = tab !== "all" || JSON.stringify(filters) !== JSON.stringify(NO_FILTERS);

  // Raccourci C : nouvelle tâche (jamais pendant la saisie dans un champ).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key.toLowerCase() !== "c" || e.ctrlKey || e.metaKey || e.altKey || el.closest("input,textarea,select,[contenteditable]")) return;
      e.preventDefault();
      if (!prefersReducedMotion()) gsap.fromTo(".e-new", { scale: 1 }, { scale: 0.97, duration: 0.09, yoyo: true, repeat: 1 });
      setCreating({});
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Entrée orchestrée (une fois, quand les données sont là) : titre, sélecteurs, filtres, puis le contenu.
  const ready = !!tasks.data;
  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) {
        gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
        return;
      }
      gsap
        .timeline()
        .from(".e-title", { autoAlpha: 0, y: 14, duration: 0.32 }, 0.12)
        .from(".e-switch", { autoAlpha: 0, y: 10, duration: 0.26, clearProps: "transform" }, 0.18)
        .from(".e-tabs .seg-item", { autoAlpha: 0, y: 8, duration: 0.26, stagger: 0.045 }, 0.2)
        .from(".e-new", { autoAlpha: 0, scale: 0.97, duration: 0.28 }, 0.26)
        .from(".e-filter", { autoAlpha: 0, y: 6, duration: 0.22, stagger: 0.04, clearProps: "transform" }, 0.24);
    },
    { scope: root, dependencies: [ready] },
  );

  const projectOptions = [
    { value: "all", label: tc("all") },
    ...(projects.data ?? []).map((p) => ({ value: p.id, label: p.name })),
    { value: "none", label: t("noProject") },
  ];
  const assigneeOptions = [{ value: "all", label: tc("all") }, ...people.members.map((m) => ({ value: m.user_id, label: m.full_name }))];
  const statusOptions = [{ value: "all", label: tc("all") }, ...STATUSES.map((s) => ({ value: s as string, label: tl(`status.${s}`) }))];
  const dueOptions = [{ value: "all", label: tc("allFem") }, ...DUE_GROUPS.map((g) => ({ value: g as string, label: tl(`due.${g}`) }))];

  return (
    <div ref={root}>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="e-title flex items-center gap-3 text-[30px] font-bold tracking-[-0.02em] text-ink">
          {t("title")}
          <span className="grid h-8 min-w-10 place-items-center rounded-full bg-(--c-dbeafe) px-2.5 text-[17px] font-semibold text-(--c-1d4ed8) transition-[background-color,translate,scale,rotate] duration-150 hover:scale-[1.04] hover:bg-(--c-bfdbfe)">
            <CountUp value={visible.length} />
          </span>
        </h1>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Segmented
          className="e-switch"
          label={t("view")}
          value={view}
          onChange={setView}
          items={[
            { value: "list", label: t("list"), icon: <List className="size-[18px]" aria-hidden /> },
            { value: "kanban", label: t("kanban"), icon: <Columns2 className="size-[18px]" aria-hidden /> },
          ]}
        />
        <span className="mx-1 hidden h-7 w-px bg-line sm:block" aria-hidden />
        <Segmented
          className="e-tabs"
          label={t("quickFilters")}
          value={tab}
          onChange={setTab}
          itemClassName="rounded-full!" inactiveClassName="border-transparent bg-(--c-eef2f7)"
          items={[
            { value: "mine", label: t("tabs.mine") },
            { value: "team", label: t("tabs.team") },
            {
              value: "overdue",
              label: t("tabs.overdue"),
              badge: overdueCount > 0 && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-(--c-fde68a) px-1.5 text-[12px] font-semibold text-(--c-92400e)">
                  <CountUp value={overdueCount} />
                </span>
              ),
            },
            { value: "all", label: t("tabs.all") },
          ]}
        />
        <div className="flex-1" />
        <Button className="e-new h-11 px-5 hover:scale-[1.015] active:scale-[0.97]" onClick={() => setCreating({})}>
          <Plus className="size-[18px]" aria-hidden />
          {t("new")}
          <kbd className="ml-1 grid size-6 place-items-center rounded-md border border-white/40 text-[12px] font-medium">C</kbd>
        </Button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.4fr)]">
        <SelectMenu className="e-filter" label={t("filters.project")} prefix={t("filters.project")} icon={<Folder className="size-4 text-ink-2" aria-hidden />} value={filters.project} options={projectOptions} onChange={(v) => setFilter("project", v)} />
        <SelectMenu className="e-filter" label={t("filters.assignee")} prefix={t("filters.assignee")} icon={<Users className="size-4 text-ink-2" aria-hidden />} value={filters.assignee} options={assigneeOptions} onChange={(v) => setFilter("assignee", v)} />
        <SelectMenu className="e-filter" label={t("filters.status")} prefix={t("filters.status")} icon={<CircleDot className="size-4 text-ink-2" aria-hidden />} value={filters.status} options={statusOptions} onChange={(v) => setFilter("status", v)} />
        <SelectMenu className="e-filter" label={t("filters.due")} prefix={t("filters.due")} icon={<CalendarDays className="size-4 text-ink-2" aria-hidden />} value={filters.due} options={dueOptions} onChange={(v) => setFilter("due", v)} />
        <label className="e-filter relative col-span-2 md:col-span-1">
          <span className="sr-only">{t("searchLabel")}</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => setFilter("q", e.target.value)}
            placeholder={t("searchPlaceholder")}
            className="h-10 w-full rounded-input border border-line bg-surface pr-9 pl-9 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-2 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
          />
          {filters.q && (
            <button type="button" onClick={() => setFilter("q", "")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-2 hover:text-brand" aria-label={tc("clearSearch")}>
              <X className="size-4" aria-hidden />
            </button>
          )}
        </label>
      </div>

      <div className="mt-5">
        {tasks.isError ? (
          <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
            <p className="text-ink">{errorMessage(tasks.error)}</p>
            <Button variant="secondary" className="mt-4" onClick={() => tasks.refetch()}>
              {tc("retry")}
            </Button>
          </div>
        ) : !tasks.data ? (
          <ListSkeleton />
        ) : (
          <ViewSwap view={view}>
            {view === "list" ? (
              <TaskList
                tasks={visible}
                empty={emptyText(all.length, filters.q, filtered, t)}
                onCreate={() => setCreating({})}
                onReset={() => {
                  setTab("all");
                  setFilters(NO_FILTERS);
                }}
              />
            ) : (
              <TaskKanban tasks={visible} onCreate={(status) => setCreating({ status })} />
            )}
          </ViewSwap>
        )}
      </div>

      {creating && <CreateTaskPanel onClose={() => setCreating(null)} />}
    </div>
  );
}

function emptyText(total: number, q: string, filtered: boolean, t: (key: string) => string): { title: string; detail: string; reset: boolean } {
  if (total === 0) return { title: t("empty.none.title"), detail: t("empty.none.detail"), reset: false };
  if (q) return { title: t("empty.search.title"), detail: t("empty.search.detail"), reset: true };
  if (filtered) return { title: t("empty.filtered.title"), detail: t("empty.filtered.detail"), reset: true };
  return { title: t("empty.other.title"), detail: "", reset: false };
}

/** Liste ⇄ Kanban : la nouvelle vue arrive (fondu, y 8 → 0) sans attendre la sortie de l'ancienne. */
function ViewSwap({ view, children }: { view: View; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useGSAP(
    () => {
      if (first.current) {
        first.current = false;
        return;
      }
      gsap.fromTo(box.current, { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 8 }, { autoAlpha: 1, y: 0, duration: 0.24, clearProps: "transform" });
    },
    { dependencies: [view] },
  );
  return <div ref={box}>{children}</div>;
}

/** Squelette fidèle au tableau (mêmes colonnes) avec un reflet très discret. */
function ListSkeleton() {
  const t = useTranslations("tasks");
  return (
    <div aria-busy="true" aria-label={t("loading")} className="overflow-hidden rounded-card border border-line bg-surface">
      <div className="h-11 border-b border-line bg-bg" />
      {Array.from({ length: 9 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 border-b border-line px-4 py-3.5 last:border-0">
          <span className="sl-shimmer size-4 rounded" />
          <span className="sl-shimmer h-4 w-[30%] rounded" />
          <span className="sl-shimmer size-7 rounded-full" />
          <span className="sl-shimmer h-4 w-[10%] rounded" />
          <span className="sl-shimmer h-4 w-[9%] rounded" />
          <span className="sl-shimmer h-6 w-16 rounded-full" />
          <span className="sl-shimmer h-6 w-16 rounded-full" />
        </div>
      ))}
    </div>
  );
}

