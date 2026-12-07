"use client";

import { ArrowRight, Ban, CalendarDays, CheckCircle2, Clock3, FolderOpen, MoreHorizontal, Pause, Play, Plus, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { intlLocale } from "@/i18n/client-locale";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import {
  formatDay,
  isoDay,
  useProjects,
  useTasks,
  useUpdateProject,
  type Project,
  type ProjectStatus,
  type Task,
} from "@/features/tasks/queries";
import { CreateProjectPanel } from "./create-project-panel";
import { Link } from "@/i18n/navigation";

type Tab = ProjectStatus | "all";
const TABS: Tab[] = ["active", "on_hold", "done", "all"];

type Stats = { total: number; validated: number; overdue: number; blocked: number; next: string | null };

const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Chiffres d'un projet calculés à partir de ses tâches (les tâches annulées ne comptent pas). */
function projectStats(tasks: Task[], today = isoDay(new Date())): Stats {
  const live = tasks.filter((t) => t.status !== "cancelled");
  const upcoming = live.filter((t) => t.status !== "validated" && t.due_date >= today).map((t) => t.due_date).sort();
  return {
    total: live.length,
    validated: live.filter((t) => t.status === "validated").length,
    overdue: live.filter((t) => t.is_overdue).length,
    blocked: live.filter((t) => t.status === "blocked").length,
    next: upcoming[0] ?? null,
  };
}

export function ProjectsPage() {
  const t = useTranslations("projects");
  const { orgId, membership } = useWorkspace();
  const projects = useProjects(orgId);
  const tasks = useTasks(orgId);
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("active");
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const canCreate = membership.roles.some((r) => r === "admin" || r === "decider" || r === "manager");

  const all = useMemo(() => projects.data ?? [], [projects.data]);
  const counts = useMemo(() => {
    const c: Record<Tab, number> = { active: 0, on_hold: 0, done: 0, all: all.length };
    for (const p of all) c[p.status] += 1;
    return c;
  }, [all]);
  const stats = useMemo(() => {
    const byProject = new Map<string, Task[]>();
    for (const t of tasks.data ?? []) if (t.project_id) byProject.set(t.project_id, [...(byProject.get(t.project_id) ?? []), t]);
    return (id: string) => projectStats(byProject.get(id) ?? []);
  }, [tasks.data]);
  const visible = useMemo(() => {
    const q = fold(query.trim());
    return all
      .filter((p) => (tab === "all" || p.status === tab) && (!q || fold(`${p.name} ${p.description}`).includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name, intlLocale()));
  }, [all, tab, query]);

  const ready = !!projects.data;

  // Entrée (spec 12, § 2) : titre, compteur, description, onglets, recherche, bouton, puis cartes en cascade (55 ms).
  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline({ defaults: { ease: "power2.out", clearProps: "transform" } })
        .from(".j-title", { autoAlpha: 0, y: 12, duration: 0.35, ease: "power3.out" }, 0.1)
        .from(".j-count", { autoAlpha: 0, scale: 0.75, duration: 0.25, ease: "back.out(1.2)" }, 0.14)
        .from(".j-sub", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.17)
        .from(".j-tabs", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.22)
        .from(".j-search", { autoAlpha: 0, x: 10, duration: 0.25 }, 0.25)
        .from(".j-new", { autoAlpha: 0, scale: 0.96, duration: 0.25 }, 0.28)
        .from(".j-card", { autoAlpha: 0, y: 20, scale: 0.98, duration: 0.4, stagger: 0.055, ease: "power3.out" }, 0.32);
    },
    { scope: root, dependencies: [ready] },
  );

  // Filtrage (onglet, recherche) : les cartes restantes glissent à leur nouvelle place (Flip), les autres s'effacent.
  const grid = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const captureGrid = () => {
    if (grid.current && !prefersReducedMotion()) flipState.current = Flip.getState(grid.current.querySelectorAll(".j-card"));
  };
  useGSAP(
    () => {
      const state = flipState.current;
      flipState.current = null;
      if (!state || !grid.current) return;
      Flip.from(state, {
        targets: grid.current.querySelectorAll(".j-card"),
        duration: 0.35,
        ease: "power3.inOut",
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, scale: 0.96 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: "power3.out" }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.96, duration: 0.18, ease: "power2.in" }),
      });
    },
    { dependencies: [tab, query] },
  );

  // Projet tout juste créé : la carte apparaît en place (spec 12, § 19.2).
  const seen = useRef<Set<string> | null>(null);
  useGSAP(
    () => {
      if (!ready) return;
      if (seen.current === null) return void (seen.current = new Set(all.map((p) => p.id)));
      for (const p of all) {
        if (seen.current.has(p.id)) continue;
        seen.current.add(p.id);
        const card = grid.current?.querySelector(`[data-project="${p.id}"]`);
        if (card && !prefersReducedMotion()) gsap.fromTo(card, { autoAlpha: 0, y: 16, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "power3.out", delay: 0.3, clearProps: "transform" });
      }
    },
    { dependencies: [ready, all.map((p) => p.id).join()] },
  );

  return (
    <div ref={root}>
      <header>
        <h1 className="j-title flex items-center gap-3 text-[30px] font-bold tracking-[-0.02em] text-ink">
          {t("title")}
          <span className="j-count inline-grid h-8 min-w-8 place-items-center rounded-full bg-surface-2 px-2.5 text-[15px] font-semibold text-ink">
            <CountUp value={all.length} />
          </span>
        </h1>
        <p className="j-sub mt-1 text-[15px] text-ink-2">{t("subtitle")}</p>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <UnderlineTabs
          value={tab}
          counts={counts}
          onChange={(v) => {
            captureGrid();
            setTab(v);
          }}
        />
        <div className="ml-auto flex items-center gap-3">
          <SearchBox
            value={query}
            onChange={(v) => {
              captureGrid();
              setQuery(v);
            }}
          />
          {canCreate && (
            <Button className="j-new group" onClick={() => setCreating(true)}>
              <Plus className="size-4 transition-[translate,scale,rotate] duration-200 group-hover:rotate-90" aria-hidden />
              {t("new")}
            </Button>
          )}
        </div>
      </div>

      {projects.isError ? (
        <p role="alert" className="mt-8 rounded-card border border-(--c-fde68a) bg-(--c-fffbeb) p-4 text-[14px] text-warning-text">
          {errorMessage(projects.error)}
        </p>
      ) : !ready ? (
        <GridSkeleton />
      ) : visible.length === 0 ? (
        <Empty filtered={all.length > 0} canCreate={canCreate} onCreate={() => setCreating(true)} />
      ) : (
        <div ref={grid} className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
          {visible.map((p) => (
            <ProjectCard key={p.id} project={p} stats={stats(p.id)} />
          ))}
        </div>
      )}

      {creating && <CreateProjectPanel onClose={() => setCreating(false)} />}
    </div>
  );
}

// --- Onglets soulignés et recherche --------------------------------------------------------

function UnderlineTabs({ value, counts, onChange }: { value: Tab; counts: Record<Tab, number>; onChange: (v: Tab) => void }) {
  const t = useTranslations("projects");
  const root = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  // Le trait bleu glisse sous l'onglet choisi, à sa position et sa largeur réelles (350 ms, power3.inOut).
  useGSAP(
    () => {
      const target = root.current?.querySelector<HTMLElement>(`[data-tab="${value}"]`);
      if (!target) return;
      const instant = !placed.current || prefersReducedMotion();
      placed.current = true;
      gsap.to(".tab-bar", { x: target.offsetLeft, width: target.offsetWidth, duration: instant ? 0 : 0.35, ease: "power3.inOut" });
    },
    { scope: root, dependencies: [value, counts.all] },
  );
  return (
    <div ref={root} role="tablist" aria-label={t("tabsLabel")} className="j-tabs relative flex border-b border-line">
      {TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          role="tab"
          data-tab={tab}
          aria-selected={value === tab}
          onClick={() => onChange(tab)}
          onKeyDown={(e) => {
            const i = TABS.indexOf(value);
            if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
              const next = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
              onChange(next);
              root.current?.querySelector<HTMLElement>(`[data-tab="${next}"]`)?.focus();
            }
          }}
          tabIndex={value === tab ? 0 : -1}
          className={`flex h-11 items-center gap-2 rounded-t-input px-3.5 text-[15px] font-medium transition-colors duration-200 hover:bg-(--c-eff6ff) hover:text-brand ${
            value === tab ? "text-brand" : "text-ink"
          }`}
        >
          {t(`tabs.${tab}`)}
          <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[12px] font-semibold ${value === tab ? "bg-(--c-dbeafe) text-brand" : "bg-surface-2 text-ink-2"}`}>
            {counts[tab]}
          </span>
        </button>
      ))}
      <span className="tab-bar absolute -bottom-px left-0 h-[3px] w-0 rounded-full bg-brand" aria-hidden />
    </div>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useTranslations("projects");
  const tc = useTranslations("common");
  return (
    <label className="j-search group relative block w-[min(100%,260px)]">
      <span className="sr-only">{t("searchLabel")}</span>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3 transition-colors duration-150 group-focus-within:text-brand" aria-hidden />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("searchPlaceholder")}
        className="h-10 w-full rounded-input border border-line bg-surface pr-9 pl-9 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button type="button" onClick={() => onChange("")} aria-label={tc("clearSearch")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1 text-ink-3 hover:bg-surface-2 hover:text-ink">
          <X className="size-4" aria-hidden />
        </button>
      )}
    </label>
  );
}

// --- Carte projet ------------------------------------------------------------------------------

const STATUS_STYLES: Record<ProjectStatus, string> = {
  active: "bg-(--c-dbeafe) text-(--c-2563eb)",
  on_hold: "bg-(--c-fef3c7) text-(--c-b45309)",
  done: "bg-(--c-dcfce7) text-(--c-15803d)",
};

function ProjectCard({ project, stats }: { project: Project; stats: Stats }) {
  const t = useTranslations("projects");
  const tl = useTranslations("labels");
  const tc = useTranslations("common");
  const { orgId, slug, me, isAdmin } = useWorkspace();
  const people = usePeople(orgId);
  const update = useUpdateProject(orgId);
  const toast = useToast();
  const card = useRef<HTMLElement>(null);
  const pct = stats.total ? Math.round((stats.validated / stats.total) * 100) : 0;
  const owner = people.name(project.owner_id);
  const members = project.member_ids.filter((id) => id !== project.owner_id);
  const canEdit = isAdmin || project.owner_id === me.user_id;
  const href = `/${slug}/tasks?projet=${project.id}`;

  // Contenu de la carte (spec 12, § 6.2, 8, 9, 10) : textes, avatars, anneau et barre qui se remplissent.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const ring = card.current?.querySelector<SVGCircleElement>(".ring-value");
      const bar = card.current?.querySelector<HTMLElement>(".bar-value");
      const num = card.current?.querySelector<HTMLElement>(".ring-num");
      const shown = { n: Number(card.current?.dataset.pct ?? 0) };
      const tl = gsap.timeline({ delay: reduce ? 0 : 0.45 });
      if (!card.current?.dataset.pct && !reduce) {
        tl.from(".c-name, .c-desc", { autoAlpha: 0, y: 6, duration: 0.2, stagger: 0.03 }, 0.05)
          .from(".c-owner", { autoAlpha: 0, scale: 0.8, duration: 0.25, ease: "back.out(1.2)" }, 0.08)
          .from(".c-stack > *", { autoAlpha: 0, x: 8, duration: 0.2, stagger: 0.04 }, 0.1)
          .from(".c-stat", { autoAlpha: 0, y: 5, duration: 0.2, stagger: 0.04 }, 0.2)
          .from(".c-due", { autoAlpha: 0, duration: 0.25 }, 0.26);
      }
      tl.to(ring ?? [], { strokeDashoffset: 100 - pct, duration: reduce ? 0 : card.current?.dataset.pct ? 0.35 : 0.5, ease: "power2.out" }, 0.1)
        .to(bar ?? [], { width: `${pct}%`, duration: reduce ? 0 : 0.5, ease: "power2.out" }, 0.1)
        .to(shown, { n: pct, duration: reduce ? 0 : 0.5, ease: "power2.out", onUpdate: () => num && (num.textContent = `${Math.round(shown.n)}${tc("pct")}`) }, 0.1);
      if (card.current) card.current.dataset.pct = String(pct);
    },
    { scope: card, dependencies: [pct], revertOnUpdate: false },
  );

  async function setStatus(status: ProjectStatus) {
    try {
      await update.mutateAsync({ id: project.id, patch: { status } });
      toast(t("statusToast", { name: project.name, status: tl(`projectStatus.${status}`).toLowerCase() }));
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  }

  const actions: { status: ProjectStatus; label: string; icon: typeof Pause }[] =
    project.status === "active"
      ? [
          { status: "on_hold", label: t("actions.pause"), icon: Pause },
          { status: "done", label: t("actions.done"), icon: CheckCircle2 },
        ]
      : project.status === "on_hold"
        ? [
            { status: "active", label: t("actions.resume"), icon: Play },
            { status: "done", label: t("actions.done"), icon: CheckCircle2 },
          ]
        : [{ status: "active", label: t("actions.reopen"), icon: Play }];

  return (
    <article
      ref={card}
      data-project={project.id}
      className="j-card group relative flex flex-col rounded-card border border-line bg-surface p-5 shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-[translate,scale,rotate,border-color,box-shadow] duration-250 ease-out hover:-translate-y-1 hover:border-brand hover:shadow-[0_14px_30px_-14px_rgb(37_99_235/0.35)] focus-within:border-brand motion-reduce:hover:translate-y-0"
    >
      <div className="flex items-start justify-between gap-2">
        <span key={project.status} className={`badge inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-medium ${STATUS_STYLES[project.status]}`}>
          <span className="size-1.5 rounded-full bg-current" aria-hidden />
          {tl(`projectStatus.${project.status}`)}
        </span>
        <Dropdown
          align="right"
          className="z-10"
          trigger={({ open, toggle }) => (
            <button
              type="button"
              onClick={toggle}
              aria-haspopup="menu"
              aria-expanded={open}
              aria-label={t("actionsOn", { name: project.name })}
              className="rounded-md p-1 text-ink-2 opacity-70 transition-[opacity,background-color] duration-150 group-hover:opacity-100 hover:bg-surface-2 hover:text-ink"
            >
              <MoreHorizontal className="size-5" aria-hidden />
            </button>
          )}
        >
          {(close) => (
            <ul role="menu" className="min-w-[220px]">
              <MenuItem href={href} icon={FolderOpen} label={t("viewTasks")} onSelect={close} />
              {canEdit ? (
                actions.map((a) => (
                  <MenuItem
                    key={a.status}
                    icon={a.icon}
                    label={a.label}
                    onSelect={() => {
                      close();
                      void setStatus(a.status);
                    }}
                  />
                ))
              ) : (
                <li role="none" className="flex items-center gap-2 px-2.5 py-2 text-[13px] text-ink-3">
                  <Ban className="size-4" aria-hidden />
                  {t("ownerOnly")}
                </li>
              )}
            </ul>
          )}
        </Dropdown>
      </div>

      <h2 className="c-name mt-3 text-[19px] leading-snug font-bold text-ink">
        <Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-card after:content-['']">
          {project.name}
        </Link>
      </h2>
      <p className={`c-desc mt-1 line-clamp-2 min-h-[42px] text-[14px] ${project.description ? "text-ink-2" : "text-ink-3"}`}>{project.description || t("noDescription")}</p>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <Avatar name={owner} size={38} className="c-owner hover:scale-[1.08]" />
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-semibold text-ink">{owner}</p>
            <p className="text-[12.5px] text-ink-2">{t("owner")}</p>
          </div>
        </div>
        {members.length > 0 && (
          <div className="c-stack relative z-10 flex items-center -space-x-1.5" aria-label={t("members", { count: members.length })}>
            {members.slice(0, 3).map((id) => (
              <span key={id} title={people.name(id)} className="rounded-full ring-2 ring-surface transition-[translate,scale,rotate] duration-150 hover:z-10 hover:-translate-y-[3px]">
                <Avatar name={people.name(id)} size={26} />
              </span>
            ))}
            {members.length > 3 && (
              <span className="grid size-[26px] place-items-center rounded-full bg-surface-2 text-[11px] font-semibold text-ink-2 ring-2 ring-surface">+{members.length - 3}</span>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <div className="relative size-[58px] shrink-0">
          <svg viewBox="0 0 36 36" className="size-full -rotate-90" aria-hidden>
            <circle cx="18" cy="18" r="15.9155" fill="none" stroke="#E2E8F0" strokeWidth="3.2" />
            <circle className="ring-value" cx="18" cy="18" r="15.9155" fill="none" stroke="#2563EB" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="100" strokeDashoffset="100" />
          </svg>
          <span className="ring-num absolute inset-0 grid place-items-center text-[13px] font-semibold text-ink">0{tc("pct")}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14px] text-ink">
            {stats.total ? t("validated", { done: stats.validated, total: stats.total }) : t("noTasks")}
          </p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-(--c-e2e8f0)" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t("progress")}>
            <div className="bar-value h-full w-0 rounded-full bg-brand" />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className={`c-stat inline-flex h-7 items-center gap-1.5 rounded-input px-2.5 text-[13px] font-medium ${stats.overdue ? "bg-(--c-fef3c7) text-(--c-b45309)" : "bg-surface-2 text-ink-2"}`}>
          <Clock3 className="size-3.5" aria-hidden />
          <CountUp value={stats.overdue} /> {t("overdue")}
        </span>
        <span className="c-stat inline-flex h-7 items-center gap-1.5 rounded-input bg-surface-2 px-2.5 text-[13px] font-medium text-ink-2">
          <Ban className="size-3.5" aria-hidden />
          <CountUp value={stats.blocked} /> {t("blocked", { count: stats.blocked })}
        </span>
      </div>

      <p className="c-due mt-3 flex items-center gap-2 text-[13.5px] text-ink-2">
        <CalendarDays className="size-4 transition-colors duration-150 group-hover:text-brand" aria-hidden />
        {stats.next
          ? t.rich("nextDue", { date: formatDay(stats.next).replace(/ \d{4}$/, ""), b: (chunks) => <span className="text-ink">{chunks}</span> })
          : t("noDue")}
      </p>

      <span className="pointer-events-none mt-3 flex translate-y-[5px] items-center justify-center gap-2 rounded-input bg-(--c-eff6ff) py-2 text-[14.5px] font-semibold text-brand opacity-0 transition-[opacity,translate,scale,rotate] duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100" aria-hidden>
        {t("open")}
        <ArrowRight className="size-4 transition-[translate,scale,rotate] duration-200 group-hover:translate-x-1" />
      </span>
    </article>
  );
}

function MenuItem({ icon: Icon, label, onSelect, href }: { icon: typeof Pause; label: string; onSelect: () => void; href?: string }) {
  const cls = "flex w-full items-center gap-2.5 rounded-input px-2.5 py-2 text-left text-[14px] text-ink outline-none transition-colors duration-150 hover:bg-(--c-eff6ff) focus-visible:bg-(--c-eff6ff)";
  return (
    <li role="none">
      {href ? (
        <Link role="menuitem" href={href} onClick={onSelect} className={cls}>
          <Icon className="size-4 text-ink-2" aria-hidden />
          {label}
        </Link>
      ) : (
        <button role="menuitem" type="button" onClick={onSelect} className={cls}>
          <Icon className="size-4 text-ink-2" aria-hidden />
          {label}
        </button>
      )}
    </li>
  );
}

// --- États ------------------------------------------------------------------------------------

function Empty({ filtered, canCreate, onCreate }: { filtered: boolean; canCreate: boolean; onCreate: () => void }) {
  const t = useTranslations("projects");
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(root.current, { autoAlpha: 0, y: 12, duration: 0.3 })
        .from(".e-icon", { autoAlpha: 0, scale: 0.9, duration: 0.25, ease: "back.out(1.1)" }, 0.05)
        .from(".e-text > *", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.05 }, 0.1);
    },
    { scope: root },
  );
  return (
    <div ref={root} className="mt-6 flex flex-col items-center rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center">
      <span className="e-icon grid size-14 place-items-center rounded-2xl bg-(--c-eff6ff) text-brand">
        <FolderOpen className="size-7" aria-hidden />
      </span>
      <div className="e-text mt-4 flex flex-col items-center">
        <p className="text-[17px] font-semibold text-ink">{t(filtered ? "empty.filteredTitle" : "empty.title")}</p>
        <p className="mt-1 max-w-sm text-[14px] text-ink-2">
          {t(filtered ? "empty.filteredDetail" : "empty.detail")}
        </p>
        {!filtered && canCreate && (
          <Button className="mt-5" onClick={onCreate}>
            <Plus className="size-4" aria-hidden />
            {t("new")}
          </Button>
        )}
      </div>
    </div>
  );
}

function GridSkeleton() {
  const t = useTranslations("projects");
  return (
    <div aria-busy="true" aria-label={t("loading")} className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-5">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="rounded-card border border-line bg-surface p-5">
          <span className="sl-shimmer block h-6 w-20 rounded-full" />
          <span className="sl-shimmer mt-4 block h-6 w-[60%] rounded" />
          <span className="sl-shimmer mt-2 block h-4 w-[90%] rounded" />
          <div className="mt-5 flex items-center gap-3">
            <span className="sl-shimmer size-[38px] rounded-full" />
            <span className="sl-shimmer h-4 w-28 rounded" />
          </div>
          <div className="mt-5 flex items-center gap-4">
            <span className="sl-shimmer size-[58px] rounded-full" />
            <span className="sl-shimmer h-3 flex-1 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
