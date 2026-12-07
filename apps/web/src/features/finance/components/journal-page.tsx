"use client";

import { ArrowRight, ArrowUpDown, Calendar, ClipboardList, Layers, Plus, Tag, TrendingUp, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { ApiError, errorMessage } from "@/lib/api";
import { usePeople } from "@/features/tasks/components/bits";
import { formatDateTime } from "@/features/tasks/queries";
import { Link } from "@/i18n/navigation";
import { EVENT_KINDS, TREASURERS, useFinanceEvents, type EventKind, type FinancialEvent } from "../queries";
import { FinanceDisabled, KindBadge, monthLabel, useMoney } from "./bits";
import { EventPanel } from "./event-panel";

const ALL = "all";
/** Effet d'une écriture sur la dette : sanction +, récupération et annulation −, correction signée. */
export const signed = (e: Pick<FinancialEvent, "kind" | "amount">) => (e.kind === "recovery" || e.kind === "cancellation" ? -e.amount : e.amount);

/** Écran 22 : journal en ajout seul, filtres, et enregistrement d'une écriture. */
export function JournalPage() {
  const tj = useTranslations("finance.journal");
  const tc = useTranslations("common");
  const tk = useTranslations("labels.financialEvent");
  const { orgId, slug, membership } = useWorkspace();
  const events = useFinanceEvents(orgId);
  const people = usePeople(orgId);
  const canRecord = membership.roles.some((r) => TREASURERS.includes(r));
  const root = useRef<HTMLDivElement>(null);
  const [month, setMonth] = useState<string>(ALL);
  const [person, setPerson] = useState<string>(ALL);
  const [kind, setKind] = useState<EventKind | typeof ALL>(ALL);
  const [panel, setPanel] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);
  const [oldestFirst, setOldestFirst] = useState(false);
  const money = useMoney();

  const list = useMemo(() => events.data ?? [], [events.data]);
  const byId = useMemo(() => new Map(list.map((e) => [e.id, e])), [list]);
  const cancelledBy = useMemo(() => new Map(list.filter((e) => e.cancels_id).map((e) => [e.cancels_id!, e])), [list]);
  const months = [...new Set(list.map((e) => e.month.slice(0, 7)))];
  const shown = list.filter((e) => (month === ALL || e.month.startsWith(month)) && (person === ALL || e.person_id === person) && (kind === ALL || e.kind === kind));
  const ordered = oldestFirst ? [...shown].reverse() : shown;
  const ready = !!events.data;
  const sum = (k: EventKind) => shown.filter((e) => e.kind === k).reduce((s, e) => s + e.amount, 0);

  useGSAP(
    () => {
      if (!ready || prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".j-title", { autoAlpha: 0, y: 14, duration: 0.4 })
        .from(".j-kpi", { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.06 }, 0.1)
        .from(".j-filter", { autoAlpha: 0, y: 8, duration: 0.3, stagger: 0.05, clearProps: "transform" }, 0.2)
        .from(".j-row", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.03 }, 0.3);
    },
    { scope: root, dependencies: [ready] },
  );
  // Nouvelle écriture : elle glisse en tête puis garde un léger halo (spec 22).
  useGSAP(
    () => {
      if (!fresh) return;
      const row = root.current?.querySelector(`[data-id="${fresh}"]`);
      if (!row || prefersReducedMotion()) return;
      gsap.timeline().from(row, { autoAlpha: 0, y: -10, duration: 0.35, ease: "power3.out" }).fromTo(row, { backgroundColor: "#EFF6FF" }, { backgroundColor: "rgba(0,0,0,0)", duration: 1.6, ease: "power1.out" }, 0.2);
    },
    { scope: root, dependencies: [fresh, list.length] },
  );

  if (events.error instanceof ApiError && events.error.code === "FINANCE_DISABLED") return <FinanceDisabled />;
  if (events.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(events.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => events.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!ready) return <JournalSkeleton />;

  const kpis = [
    { key: "fines", value: sum("fine_due") - sum("cancellation"), icon: Layers },
    { key: "recovered", value: sum("recovery"), icon: TrendingUp },
    { key: "corrections", value: sum("correction"), icon: ClipboardList },
    { key: "net", value: shown.reduce((s, e) => s + signed(e), 0), icon: ArrowUpDown },
  ] as const;

  return (
    <div ref={root}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="j-title">
          <h1 className="text-[30px] font-bold tracking-[-0.02em] text-ink">{tj("title")}</h1>
          <p className="mt-1 text-[15.5px] text-ink-2">{tj("subtitle")}</p>
        </div>
        {canRecord && (
          <Button className="active:scale-[0.97]" onClick={() => setPanel(true)}>
            <Plus className="size-4" aria-hidden />
            {tj("record")}
          </Button>
        )}
      </div>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map(({ key, value, icon: Icon }) => (
          <li key={key} className="j-kpi rounded-card border border-line bg-surface p-4">
            <p className="flex items-center gap-2 text-[13.5px] font-medium text-ink-2">
              <Icon className="size-4.5" aria-hidden />
              {tj(`kpi.${key}`)}
            </p>
            <p className="mt-2 text-[22px] leading-tight font-bold text-ink">
              <CountUp value={value} format={money} />
            </p>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="j-filter">
          <SelectMenu
            label={tj("filters.month")}
            value={month}
            icon={<Calendar className="size-4" aria-hidden />}
            options={[{ value: ALL, label: tj("filters.allMonths") }, ...months.map((m) => ({ value: m, label: monthLabel(m) }))]}
            onChange={setMonth}
          />
        </div>
        <div className="j-filter">
          <SelectMenu
            label={tj("filters.person")}
            value={person}
            icon={<User className="size-4" aria-hidden />}
            options={[{ value: ALL, label: tj("filters.allPeople") }, ...[...new Set(list.map((e) => e.person_id))].map((id) => ({ value: id, label: people.name(id) }))]}
            onChange={setPerson}
          />
        </div>
        <div className="j-filter">
          <SelectMenu
            label={tj("filters.kind")}
            value={kind}
            icon={<Tag className="size-4" aria-hidden />}
            options={[{ value: ALL, label: tj("filters.allKinds") }, ...EVENT_KINDS.map((k) => ({ value: k, label: tk(k) }))]}
            onChange={setKind}
          />
        </div>
      </div>

      {ordered.length === 0 ? (
        <p className="mt-4 rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[14.5px] text-ink-2">{tj(list.length ? "emptyFiltered" : "empty")}</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[860px] text-[14px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] font-semibold text-ink-2">
                <th className="px-4 py-3">
                  <button type="button" onClick={() => setOldestFirst((v) => !v)} className="inline-flex items-center gap-1 hover:text-ink" aria-label={tj("sort")}>
                    {tj("cols.date")}
                    <ArrowUpDown className="size-3.5" aria-hidden />
                  </button>
                </th>
                <th className="px-4 py-3">{tj("cols.person")}</th>
                <th className="px-4 py-3">{tj("cols.kind")}</th>
                <th className="px-4 py-3 text-right">{tj("cols.amount")}</th>
                <th className="px-4 py-3">{tj("cols.reference")}</th>
                <th className="px-4 py-3">{tj("cols.author")}</th>
              </tr>
            </thead>
            <tbody>
              {ordered.map((e) => {
                const cancel = cancelledBy.get(e.id);
                const target = e.cancels_id ? byId.get(e.cancels_id) : undefined;
                const amount = signed(e);
                return (
                  <tr key={e.id} data-id={e.id} className="j-row border-b border-line last:border-0 hover:bg-surface-2/60">
                    <td className="px-4 py-3 whitespace-nowrap text-ink-2">{formatDateTime(e.created_at)}</td>
                    <td className="px-4 py-3 font-medium text-ink">{people.name(e.person_id)}</td>
                    <td className="px-4 py-3">
                      <KindBadge kind={e.kind} />
                    </td>
                    <td className={`px-4 py-3 text-right font-semibold whitespace-nowrap tabular-nums ${e.cancelled ? "text-ink-3 line-through" : "text-ink"}`}>
                      {amount > 0 ? "+ " : amount < 0 ? "− " : ""}
                      {money(Math.abs(amount))}
                    </td>
                    <td className="max-w-[280px] px-4 py-3 text-ink">
                      <span className={e.cancelled ? "text-ink-3 line-through" : ""}>
                        {e.breach_id ? (
                          <Link href={`/${slug}/accountability/${e.breach_id}`} className="hover:text-brand hover:underline">
                            {tj("breachRef", { rule: e.reference ?? "" })}
                          </Link>
                        ) : (
                          (e.reference ?? (target ? tj("cancelsRef", { rule: target.reference ?? tk(target.kind) }) : "—"))
                        )}
                      </span>
                      {e.note && e.note !== e.reference && <span className="mt-0.5 block text-[12.5px] text-ink-2">{e.note}</span>}
                      {cancel && (
                        <span className="mt-0.5 flex items-center gap-1 text-[12.5px] font-medium text-brand">
                          <ArrowRight className="size-3.5" aria-hidden />
                          {tj("cancelledOn", { date: formatDateTime(cancel.created_at) })}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink-2">{e.created_by ? people.name(e.created_by) : tj("system")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="border-t border-line px-4 py-3 text-[13px] text-ink-2">{tj("count", { n: ordered.length })}</p>
        </div>
      )}

      {panel && (
        <EventPanel
          events={list}
          onClose={() => setPanel(false)}
          onCreated={(e) => {
            setMonth(ALL);
            setKind(ALL);
            setPerson(ALL);
            setFresh(e.id);
          }}
        />
      )}
    </div>
  );
}

function JournalSkeleton() {
  const tj = useTranslations("finance.journal");
  return (
    <div aria-busy="true" aria-label={tj("loading")}>
      <span className="sl-shimmer block h-9 w-64 rounded" />
      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="sl-shimmer block h-[92px] rounded-card" />
        ))}
      </div>
      <span className="sl-shimmer mt-5 block h-10 w-full rounded-input" />
      <span className="sl-shimmer mt-4 block h-72 w-full rounded-card" />
    </div>
  );
}
