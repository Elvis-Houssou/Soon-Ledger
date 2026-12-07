"use client";

import { BookOpen, Calendar, ChevronDown, ChevronRight, Database, Download, Folder, Info, Layers, Mail, Settings, ShieldAlert, ShieldCheck, SlidersHorizontal, SquareCheckBig, User, Users, Video, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Fragment, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { errorMessage } from "@/lib/api";
import { formatAmount } from "@/features/accountability/queries";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { formatDay, useTasks } from "@/features/tasks/queries";
import { intlLocale } from "@/i18n/client-locale";
import { CATEGORIES, exportUrl, useAudit, useAuditIntegrity, type AuditEvent, type AuditFilters } from "../queries";

type Category = (typeof CATEGORIES)[number];
const ICONS: Record<Category, LucideIcon> = {
  task: SquareCheckBig,
  project: Folder,
  breach: ShieldCheck,
  rulebook: BookOpen,
  policy: SlidersHorizontal,
  finance: Database,
  membership: Users,
  invitation: Mail,
  organization: Settings,
  meeting: Video,
};
const ALL = "all";
const FULL_VIEW = ["admin", "decider"];
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Écran 27 : journal d'audit en lecture seule, filtrable, exportable, chaîne vérifiée. */
export function AuditPage() {
  const t = useTranslations("audit");
  const { orgId, membership } = useWorkspace();
  const full = membership.roles.some((r) => FULL_VIEW.includes(r));
  const people = usePeople(orgId);
  const [filters, setFilters] = useState<AuditFilters>({});
  const audit = useAudit(orgId, filters);
  const integrity = useAuditIntegrity(orgId, full);
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const events = audit.data?.pages.flatMap((p) => p.items) ?? [];
  const pages = audit.data?.pages.length ?? 0;
  const describe = useDescribe();

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(".au-title", { autoAlpha: 0, y: 12, duration: 0.3, ease: "power3.out" })
        .from(".au-sub", { autoAlpha: 0, duration: 0.25 }, 0.06)
        .from(".au-badge", { autoAlpha: 0, scale: 0.96, duration: 0.3 }, 0.1)
        .from(".au-export", { autoAlpha: 0, y: 6, duration: 0.25 }, 0.13)
        .from(".au-filters", { autoAlpha: 0, y: 12, duration: 0.3 }, 0.16)
        .from(".au-table", { autoAlpha: 0, y: 14, duration: 0.35, ease: "power3.out" }, 0.22);
    },
    { scope: root },
  );
  // Lignes : cascade à l'arrivée, puis seules les nouvelles lignes de « Charger plus » entrent.
  const shown = useRef(0);
  useGSAP(
    () => {
      const rows = gsap.utils.toArray<HTMLElement>(".au-row", root.current).slice(shown.current);
      shown.current = events.length;
      if (rows.length && !prefersReducedMotion()) gsap.from(rows, { autoAlpha: 0, y: 8, duration: 0.22, stagger: 0.045, ease: "power2.out", delay: pages > 1 ? 0 : 0.3 });
    },
    { scope: root, dependencies: [events.length] },
  );
  const filter = (patch: AuditFilters) => {
    shown.current = 0;
    setOpen(null);
    setFilters((f) => ({ ...f, ...patch }));
  };

  return (
    <div ref={root}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="au-title text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{t("title")}</h1>
          <p className="au-sub mt-1 text-[15px] text-ink-2">{t(full ? "subtitle" : "subtitleOwn")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {full && <IntegrityBadge state={integrity.isError ? "error" : !integrity.data ? "checking" : integrity.data.ok ? "ok" : "broken"} count={integrity.data?.count ?? 0} />}
          <a href={exportUrl(orgId, filters)} download className="au-export inline-flex h-10 items-center gap-2 rounded-button border border-line bg-surface px-4 text-[14.5px] font-medium text-ink transition-colors duration-200 hover:border-(--c-93c5fd) hover:bg-(--c-eff6ff)">
            <Download className="size-4" aria-hidden />
            {t("export")}
          </a>
        </div>
      </div>

      <div className="au-filters mt-6 grid gap-3 rounded-card border border-line bg-surface p-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <fieldset className="flex items-center gap-2 rounded-input border border-line px-3">
          <legend className="sr-only">{t("period")}</legend>
          <Calendar className="size-4 shrink-0 text-ink-2" aria-hidden />
          <input type="date" aria-label={t("from")} value={filters.start ?? ""} max={filters.end} onChange={(e) => filter({ start: e.target.value })} className="h-10 min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none" />
          <span className="text-ink-3" aria-hidden>
            →
          </span>
          <input type="date" aria-label={t("to")} value={filters.end ?? ""} min={filters.start} onChange={(e) => filter({ end: e.target.value })} className="h-10 min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none" />
        </fieldset>
        {full && (
          <SelectMenu
            label={t("person")}
            prefix={t("person")}
            icon={<User className="size-4 text-ink-2" aria-hidden />}
            value={filters.actor ?? ALL}
            onChange={(v) => filter({ actor: v === ALL ? undefined : v })}
            options={[{ value: ALL, label: t("everyone") }, ...people.members.map((m) => ({ value: m.user_id, label: m.full_name }))]}
          />
        )}
        <SelectMenu
          label={t("type")}
          prefix={t("type")}
          icon={<Layers className="size-4 text-ink-2" aria-hidden />}
          value={filters.category ?? ALL}
          onChange={(v) => filter({ category: v === ALL ? undefined : v })}
          options={[{ value: ALL, label: t("allTypes") }, ...CATEGORIES.map((c) => ({ value: c, label: t(`category.${c}`) }))]}
        />
      </div>

      <div className="au-table mt-5 overflow-x-auto rounded-card border border-line bg-surface">
        {audit.isError ? (
          <div role="alert" className="p-8 text-center">
            <p className="text-ink">{errorMessage(audit.error)}</p>
            <Button variant="secondary" className="mt-4" onClick={() => audit.refetch()}>
              {t("retry")}
            </Button>
          </div>
        ) : audit.isPending ? (
          <div aria-busy="true" className="space-y-2 p-4">
            {[0, 1, 2, 3, 4].map((i) => (
              <span key={i} className="sl-shimmer block h-12 rounded-input" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <p className="p-10 text-center text-[14.5px] text-ink-2">{t("empty")}</p>
        ) : (
          <table className="w-full min-w-[860px] text-left text-[14px]">
            <thead className="border-b border-line bg-bg text-[13px] text-ink-2">
              <tr>
                <th className="w-10" />
                <th className="py-3 pr-4 font-medium">{t("col.when")}</th>
                <th className="py-3 pr-4 font-medium">{t("col.actor")}</th>
                <th className="py-3 pr-4 font-medium">{t("col.action")}</th>
                <th className="py-3 pr-4 font-medium">{t("col.object")}</th>
                <th className="py-3 pr-4 font-medium">{t("col.detail")}</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <Row key={e.id} event={e} d={describe} open={open === e.id} onToggle={() => setOpen(open === e.id ? null : e.id)} />
              ))}
            </tbody>
          </table>
        )}
      </div>
      {audit.hasNextPage && (
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" loading={audit.isFetchingNextPage} onClick={() => audit.fetchNextPage()}>
            <ChevronDown className="size-4" aria-hidden />
            {t("more")}
          </Button>
        </div>
      )}
    </div>
  );
}

function IntegrityBadge({ state, count }: { state: "checking" | "ok" | "broken" | "error"; count: number }) {
  const t = useTranslations("audit.integrity");
  const badge = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    if (state !== "checking" && badge.current && !prefersReducedMotion()) gsap.fromTo(badge.current, { scale: 0.97 }, { scale: 1, duration: 0.25, ease: "power2.out" });
  }, { dependencies: [state] });
  const tone = { checking: "bg-surface-2 text-ink-2", ok: "bg-(--c-ecfdf5) text-success-text", broken: "bg-(--c-fffbeb) text-warning-text", error: "bg-surface-2 text-ink-2" }[state];
  const Icon = state === "broken" ? ShieldAlert : state === "error" ? Info : ShieldCheck;
  return (
    <p ref={badge} role="status" className={`au-badge inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] font-medium ${tone}`}>
      <Icon className="size-4.5" aria-hidden />
      {t(state, { n: count })}
    </p>
  );
}

/** Libellés : action, objet, détail, valeurs. Tout ce qui n'est pas connu s'affiche tel quel. */
function useDescribe() {
  const t = useTranslations("audit");
  const ts = useTranslations("labels.status");
  const tr = useTranslations("labels.role");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const tasks = useTasks(orgId);
  const titles = new Map((tasks.data ?? []).map((x) => [x.id, x.title]));

  const value = (key: string, v: unknown): string => {
    if (v === null || v === undefined || v === "") return "—";
    if (typeof v === "boolean") return v ? tc("yes") : tc("no");
    if (Array.isArray(v)) return v.length ? v.map((x) => value(key, x)).join(", ") : "—";
    if (typeof v === "object") return JSON.stringify(v);
    const s = String(v);
    if (key === "amount" && typeof v === "number") return `${formatAmount(v)} ${tc("currency")}`;
    if ((key === "from" || key === "to" || key === "status") && ts.has(s)) return ts(s);
    if (key === "roles" && tr.has(s)) return tr(s);
    if (UUID.test(s)) return titles.get(s) ?? people.name(s);
    if (ISO_DAY.test(s)) return formatDay(s);
    return s;
  };
  const field = (key: string) => (t.has(`fields.${key}`) ? t(`fields.${key}`) : key);
  const action = (a: string) => (t.has(`actions.${a.replace(".", "_")}`) ? t(`actions.${a.replace(".", "_")}`) : a);

  const object = (e: AuditEvent): string => {
    const d = { ...e.before, ...e.after } as Record<string, unknown>;
    if (e.object_type === "task") return titles.get(e.object_id) ?? (d.title as string) ?? t("objectType.task");
    for (const k of ["title", "name", "email", "rule"]) if (typeof d[k] === "string") return d[k] as string;
    if (typeof d.person_id === "string") return people.name(d.person_id);
    return t.has(`objectType.${e.object_type}`) ? t(`objectType.${e.object_type}`) : e.object_type;
  };

  const detail = (e: AuditEvent): string => {
    const before = (e.before ?? {}) as Record<string, unknown>;
    const after = (e.after ?? {}) as Record<string, unknown>;
    const changed = Object.keys(after).find((k) => k in before && JSON.stringify(before[k]) !== JSON.stringify(after[k]));
    if (changed) return `${field(changed)} : ${value(changed, before[changed])} → ${value(changed, after[changed])}`;
    if ("from" in after && "to" in after) return `${value("from", after.from)} → ${value("to", after.to)}`;
    const k = ["reason", "amount", "roles", "due_date", "status"].find((x) => x in after) ?? Object.keys(after)[0];
    return k ? `${field(k)} : ${value(k, after[k])}` : "";
  };
  return { value, field, action, object, detail, actor: (id: string | null | undefined, name: string | null | undefined) => (id ? (name ?? people.name(id)) : t("system")) };
}

type Describe = ReturnType<typeof useDescribe>;

function Row({ event: e, d, open, onToggle }: { event: AuditEvent; d: Describe; open: boolean; onToggle: () => void }) {
  const t = useTranslations("audit");
  const category = e.action.split(".")[0] as Category;
  const Icon = ICONS[category] ?? Layers;
  const panel = useRef<HTMLTableRowElement>(null);
  useGSAP(() => {
    if (open && panel.current && !prefersReducedMotion())
      gsap.from(panel.current.querySelectorAll(".au-diff"), { autoAlpha: 0, y: -6, duration: 0.25, stagger: 0.05, ease: "power2.out" });
  }, { dependencies: [open] });
  const author = d.actor(e.actor_user_id, e.actor_name);
  const at = new Date(e.occurred_at);
  const day = new Intl.DateTimeFormat(intlLocale(), { day: "numeric", month: "short", year: "numeric" }).format(at);
  const time = new Intl.DateTimeFormat(intlLocale(), { hour: "2-digit", minute: "2-digit" }).format(at);
  return (
    <>
      <tr className={`au-row border-b border-line last:border-0 ${open ? "bg-(--c-f1f5ff)" : "hover:bg-bg"}`}>
        <td className="pl-3">
          <button type="button" onClick={onToggle} aria-expanded={open} aria-label={t(open ? "collapse" : "expand")} className="rounded-md p-1.5 text-ink-2 hover:bg-surface-2 hover:text-ink">
            <ChevronRight className={`size-4 transition-[translate,scale,rotate] duration-200 ${open ? "rotate-90 text-brand" : ""}`} aria-hidden />
          </button>
        </td>
        <td className="py-3 pr-4 whitespace-nowrap">
          <span className="block text-ink">{day}</span>
          <span className="block text-[13px] text-ink-2 tabular-nums">{time}</span>
        </td>
        <td className="py-3 pr-4">
          <span className="flex items-center gap-2.5">
            <Avatar name={author} size={30} />
            <span className="font-medium text-ink">{author}</span>
          </span>
        </td>
        <td className="py-3 pr-4">
          <span className="inline-flex items-center gap-1.5 rounded-input bg-(--c-eef2ff) px-2.5 py-1 text-[13px] font-medium text-(--c-3730a3)">
            <Icon className="size-3.5" aria-hidden />
            {t.has(`category.${category}`) ? t(`category.${category}`) : category}
          </span>
          <span className="mt-1 block text-[12.5px] text-ink-2">{d.action(e.action)}</span>
        </td>
        <td className="max-w-[260px] truncate py-3 pr-4 text-ink">{d.object(e)}</td>
        <td className="max-w-[320px] truncate py-3 pr-4 text-ink-2">{d.detail(e)}</td>
      </tr>
      {open && (
        <tr ref={panel} className="border-b border-line bg-(--c-f8faff)">
          <td colSpan={6} className="px-4 py-4">
            <Diff event={e} d={d} />
          </td>
        </tr>
      )}
    </>
  );
}

/** Avant / Après : les valeurs qui ont changé sont surlignées ; une création n'a qu'une colonne. */
function Diff({ event: e, d }: { event: AuditEvent; d: Describe }) {
  const t = useTranslations("audit");
  const before = (e.before ?? null) as Record<string, unknown> | null;
  const after = (e.after ?? {}) as Record<string, unknown>;
  const keys = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after)])];
  const changed = (k: string) => !!before && JSON.stringify(before[k]) !== JSON.stringify(after[k]);
  const column = (title: string, data: Record<string, unknown>, highlight: boolean) => (
    <div className={`au-diff min-w-0 flex-1 rounded-input border ${highlight ? "border-(--c-bfdbfe)" : "border-line"} bg-surface`}>
      <p className={`border-b px-3 py-2 text-[13.5px] font-semibold ${highlight ? "border-(--c-bfdbfe) bg-(--c-eff6ff) text-brand" : "border-line bg-bg text-ink"}`}>{title}</p>
      <dl className="divide-y divide-line">
        {keys.map((k) => (
          <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-3 px-3 py-1.5 text-[13px]">
            <dt className="text-ink-2">{d.field(k)}</dt>
            <dd className="min-w-0 break-words">
              <span className={highlight && changed(k) ? "rounded bg-(--c-dbeafe) px-1.5 py-0.5 font-medium text-brand" : "text-ink"}>{d.value(k, data[k])}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
  return (
    <div className="flex flex-col gap-4 lg:flex-row">
      <div className="au-diff flex gap-2.5 lg:w-60">
        <Info className="mt-0.5 size-4.5 shrink-0 text-ink-2" aria-hidden />
        <div>
          <p className="text-[14px] font-semibold text-ink">{t("diffTitle")}</p>
          <p className="mt-0.5 text-[13px] text-ink-2">{d.action(e.action)}</p>
          <p className="mt-2 font-mono text-[11px] break-all text-ink-3" title={t("eventId")}>
            {e.id}
          </p>
        </div>
      </div>
      {before ? (
        <Fragment>
          {column(t("before"), before, false)}
          {column(t("after"), after, true)}
        </Fragment>
      ) : (
        column(t("recorded"), after, false)
      )}
    </div>
  );
}
