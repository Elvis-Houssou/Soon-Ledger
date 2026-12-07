"use client";

import { ArrowLeftRight, CalendarCheck2, ChevronLeft, ChevronRight, CircleCheck, Clock, Info, Landmark, Layers, Lock, TrendingUp, Users, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { ApiError, errorMessage } from "@/lib/api";
import { formatAmount } from "@/features/accountability/queries";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { isoDay } from "@/features/tasks/queries";
import { TREASURERS, monthKey, sumLines, useCloseMonth, useMonth, type Line, type MonthSummary } from "../queries";
import { ConfirmDialog, FinanceDisabled, monthLabel, useMoney } from "./bits";

/** Écran 21 : récapitulatif du mois par personne, répartition et clôture. */
export function FinancePage() {
  const tf = useTranslations("finance");
  const tc = useTranslations("common");
  const { orgId, membership } = useWorkspace();
  const [{ month, direction }, setNav] = useState(() => ({ month: isoDay(new Date()).slice(0, 7), direction: 0 }));
  const summary = useMonth(orgId, month);
  const canClose = membership.roles.some((r) => TREASURERS.includes(r));

  if (summary.error instanceof ApiError && summary.error.code === "FINANCE_DISABLED") return <FinanceDisabled />;
  if (summary.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(summary.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => summary.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  const data = summary.data;
  const go = (delta: number) => {
    setNav((n) => ({ month: monthKey(n.month, delta), direction: delta }));
  };
  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-bold tracking-[-0.02em] text-ink first-letter:uppercase">{tf("title", { month: monthLabel(month) })}</h1>
          <p className="mt-1 text-[15.5px] text-ink-2">{tf("subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <nav aria-label={tf("monthNav")} className="flex h-11 items-center rounded-button border border-line bg-surface">
            <button type="button" onClick={() => go(-1)} aria-label={tf("previous")} className="grid h-full w-10 place-items-center text-ink-2 hover:text-ink">
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <span className="min-w-36 text-center text-[15px] font-semibold text-ink first-letter:uppercase" aria-live="polite">
              {monthLabel(month)}
            </span>
            <button
              type="button"
              onClick={() => go(1)}
              disabled={!data || month >= data.current_month.slice(0, 7)}
              aria-label={tf("next")}
              className="grid h-full w-10 place-items-center text-ink-2 hover:text-ink disabled:opacity-35"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </nav>
          {data && <MonthState data={data} month={month} canClose={canClose} />}
        </div>
      </div>
      {data ? <MonthBody key={month} data={data} direction={direction} /> : <FinanceSkeleton />}
    </div>
  );
}

function MonthState({ data, month, canClose }: { data: MonthSummary; month: string; canClose: boolean }) {
  const tf = useTranslations("finance");
  const { orgId } = useWorkspace();
  const toast = useToast();
  const close = useCloseMonth(orgId);
  const [confirm, setConfirm] = useState(false);
  const pill = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    if (!prefersReducedMotion()) gsap.from(pill.current, { autoAlpha: 0, scale: 0.92, duration: 0.3, ease: "back.out(1.4)" });
  }, { dependencies: [data.closed] });

  const state = data.closed ? "closed" : data.can_close ? "closable" : month >= data.current_month.slice(0, 7) ? "open" : "pending";
  const styles = {
    closed: "bg-surface-2 text-ink-2",
    closable: "bg-(--c-ecfdf5) text-(--c-047857)",
    open: "bg-(--c-eff6ff) text-(--c-1d4ed8)",
    pending: "bg-surface-2 text-ink-2",
  }[state];
  const Icon = state === "closed" ? Lock : state === "closable" ? CircleCheck : Clock;
  return (
    <>
      <span ref={pill} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold ${styles}`}>
        <Icon className="size-4" aria-hidden />
        {tf(`state.${state}`)}
      </span>
      {canClose && data.can_close && (
        <Button onClick={() => setConfirm(true)} className="active:scale-[0.97]">
          <CalendarCheck2 className="size-4" aria-hidden />
          {tf("close", { month: monthLabel(month).split(" ")[0] })}
        </Button>
      )}
      {confirm && (
        <ConfirmDialog
          title={tf("confirm.title", { month: monthLabel(month) })}
          body={tf("confirm.body")}
          confirm={tf("confirm.action")}
          loading={close.isPending}
          onCancel={() => setConfirm(false)}
          onConfirm={() =>
            close.mutate(month, {
              onSuccess: () => (setConfirm(false), toast(tf("closedToast", { month: monthLabel(month) }))),
              onError: (err) => (setConfirm(false), toast(errorMessage(err), "error")),
            })
          }
        />
      )}
    </>
  );
}

function MonthBody({ data, direction }: { data: MonthSummary; direction: number }) {
  const tf = useTranslations("finance");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const money = useMoney();
  const root = useRef<HTMLDivElement>(null);
  // Les personnes sans aucun mouvement ni solde ce mois-ci sont masquées.
  const lines = data.lines.filter((l) => Object.entries(l).some(([k, v]) => k !== "person_id" && v !== 0));
  const total = (k: keyof Omit<Line, "person_id">) => sumLines(data.lines, k);
  const cap = data.settings.monthly_cap;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.15 });
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (direction) tl.from(root.current, { x: 24 * direction, autoAlpha: 0, duration: 0.3 });
      else
        tl.from(".f-kpi", { autoAlpha: 0, y: 12, duration: 0.35, stagger: 0.06 })
          .from(".f-table", { autoAlpha: 0, y: 12, duration: 0.4 }, 0.15)
          .from(".f-row", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.04 }, 0.3)
          .from(".f-side", { autoAlpha: 0, x: 14, duration: 0.4, stagger: 0.1 }, 0.25)
          .from(".f-note", { autoAlpha: 0, duration: 0.3 }, 0.5);
    },
    { scope: root },
  );

  const kpis = [
    { key: "fines", value: total("new_fines") - total("cancelled"), icon: Layers, hint: total("cancelled") ? tf("kpi.cancelled", { amount: money(total("cancelled")) }) : null, tint: "" },
    { key: "booked", value: total("booked"), icon: Wallet, hint: cap ? tf("kpi.cap", { amount: money(cap) }) : tf("kpi.noCap"), tint: "" },
    {
      key: "pending",
      value: total("carry_out"),
      icon: Clock,
      hint: total("carry_out") ? tf("kpi.carried", { month: monthLabel(monthKey(data.month.slice(0, 7), 1)).split(" ")[0] }) : null,
      tint: total("carry_out") ? "border-(--c-fde68a) bg-(--c-fffbeb)" : "",
    },
    { key: "recovered", value: total("recovered"), icon: TrendingUp, hint: null, tint: "" },
    { key: "debt", value: total("debt_end"), icon: Landmark, hint: null, tint: "" },
  ] as const;

  return (
    <div ref={root} className="mt-6">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map(({ key, value, icon: Icon, hint, tint }) => (
          <li key={key} className={`f-kpi rounded-card border border-line bg-surface p-4 ${tint}`}>
            <p className={`flex items-center gap-2 text-[14px] font-medium ${key === "pending" && value ? "text-warning-text" : "text-ink-2"}`}>
              <Icon className="size-4.5" aria-hidden />
              {tf(`kpi.${key}`)}
            </p>
            <p className={`mt-2 text-[24px] leading-tight font-bold ${key === "pending" && value ? "text-warning-text" : "text-ink"}`}>
              <CountUp value={value} format={money} />
            </p>
            {hint && <p className="mt-1 text-[12.5px] text-ink-2">{hint}</p>}
          </li>
        ))}
      </ul>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="f-table min-w-0 rounded-card border border-line bg-surface p-5" aria-labelledby="f-detail">
          <h2 id="f-detail" className="text-[18px] font-semibold text-ink first-letter:uppercase">
            {tf("detail", { month: monthLabel(data.month.slice(0, 7)) })}
          </h2>
          {lines.length === 0 ? (
            <p className="mt-6 rounded-input bg-surface-2 p-6 text-center text-[14px] text-ink-2">{tf("emptyMonth")}</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[720px] text-[14px]">
                <thead>
                  <tr className="bg-surface-2 text-left text-[12.5px] font-semibold text-ink-2">
                    <th className="rounded-l-input px-3 py-2.5">{tf("cols.person")}</th>
                    {(["carry_in", "new_fines", "booked", "carry_out", "recovered", "debt_end"] as const).map((c, i, all) => (
                      <th key={c} className={`px-3 py-2.5 text-right ${i === all.length - 1 ? "rounded-r-input" : ""}`}>
                        {tf(`cols.${c}`)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {lines.map((l) => (
                    <tr key={l.person_id} className="f-row border-b border-line last:border-0">
                      <td className="px-3 py-3">
                        <span className="flex items-center gap-2.5 font-medium text-ink">
                          <Avatar name={people.name(l.person_id)} size={32} />
                          {people.name(l.person_id)}
                        </span>
                      </td>
                      <Amount n={l.carry_in} />
                      <Amount n={l.new_fines - l.cancelled} />
                      <Amount n={l.booked} />
                      <Amount n={l.carry_out} pending />
                      <Amount n={l.recovered} />
                      <Amount n={l.debt_end} strong />
                    </tr>
                  ))}
                </tbody>
                {lines.length > 1 && (
                  <tfoot>
                    <tr className="bg-(--c-eff6ff) font-semibold text-ink">
                      <td className="rounded-l-input px-3 py-3">{tf("cols.total")}</td>
                      <Amount n={total("carry_in")} />
                      <Amount n={total("new_fines") - total("cancelled")} />
                      <Amount n={total("booked")} />
                      <Amount n={total("carry_out")} pending />
                      <Amount n={total("recovered")} />
                      <Amount n={total("debt_end")} strong last />
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
          {total("dropped") > 0 && <p className="mt-3 text-[13px] text-ink-2">{tf("dropped", { amount: money(total("dropped")) })}</p>}
        </section>

        <div className="space-y-5">
          {data.distribution && <Distribution data={data} />}
          <section className="f-side rounded-card border border-line bg-surface p-5" aria-labelledby="f-calc">
            <h2 id="f-calc" className="flex items-center gap-2 text-[17px] font-semibold text-ink">
              <ArrowLeftRight className="size-4.5 text-brand" aria-hidden />
              {tf("calc.title")}
            </h2>
            <p className="mt-3 rounded-input bg-(--c-fffbeb) px-3 py-2 text-[13.5px] font-medium text-ink">{tf("calc.base")}</p>
            <ul className="mt-3 space-y-2 text-[13.5px] text-ink-2">
              <li>{cap ? tf("calc.cap", { amount: money(cap) }) : tf("calc.noCap")}</li>
              <li>{tf(`calc.overflow.${data.settings.overflow}`)}</li>
              <li>{tf("calc.debt")}</li>
            </ul>
          </section>
        </div>
      </div>
      <p className="f-note mt-5 flex items-center gap-2 rounded-card border border-(--c-bfdbfe) bg-(--c-eff6ff) px-4 py-3 text-[14px] font-medium text-ink">
        <Info className="size-4.5 shrink-0 text-brand" aria-hidden />
        {tf("note")}
      </p>
    </div>
  );
}

function Amount({ n, pending, strong, last }: { n: number; pending?: boolean; strong?: boolean; last?: boolean }) {
  return (
    <td className={`px-3 py-3 text-right whitespace-nowrap tabular-nums ${strong ? "font-semibold text-ink" : "text-ink"} ${last ? "rounded-r-input" : ""}`}>
      {pending && n ? <span className="rounded-md bg-(--c-fef3c7) px-2 py-1 text-warning-text">{formatAmount(n)}</span> : formatAmount(n)}
    </td>
  );
}

function Distribution({ data }: { data: MonthSummary }) {
  const tf = useTranslations("finance.distribution");
  const money = useMoney();
  const d = data.distribution!;
  const fundPct = data.settings.fund_share_pct;
  return (
    <section className="f-side rounded-card border border-line bg-surface p-5" aria-labelledby="f-dist">
      <h2 id="f-dist" className="text-[17px] font-semibold text-ink">
        {tf("title")}
      </h2>
      <p className="mt-1 text-[13.5px] text-ink-2">{tf("recovered", { amount: money(d.recovered) })}</p>
      <ul className="mt-3 divide-y divide-line rounded-input border border-line">
        <li className="flex items-center justify-between gap-3 px-3 py-2.5 text-[14px]">
          <span className="flex items-center gap-2 font-medium text-ink">
            <Wallet className="size-4 text-ink-2" aria-hidden />
            {tf("fund", { pct: fundPct })}
          </span>
          <span className="font-semibold tabular-nums">{money(d.fund)}</span>
        </li>
        <li className="px-3 py-2.5 text-[14px]">
          <span className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-medium text-ink">
              <Users className="size-4 text-ink-2" aria-hidden />
              {tf("people", { pct: 100 - fundPct })}
            </span>
            <span className="font-semibold tabular-nums">{money(d.people_share)}</span>
          </span>
          <span className="mt-1 block pl-6 text-[12.5px] text-ink-2">
            {d.eligible.length ? tf("perPerson", { n: d.eligible.length, amount: money(d.per_person) }) : tf("noEligible")}
          </span>
        </li>
      </ul>
      {(d.pending_in > 0 || d.pending_out > 0) && <p className="mt-2 text-[12.5px] text-ink-2">{tf("pending", { inAmount: money(d.pending_in), outAmount: money(d.pending_out) })}</p>}
      <p className="mt-3 flex gap-2 rounded-input bg-(--c-eff6ff) px-3 py-2 text-[13px] text-ink">
        <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
        {tf("rule")}
      </p>
    </section>
  );
}

function FinanceSkeleton() {
  const tf = useTranslations("finance");
  return (
    <div className="mt-6" aria-busy="true" aria-label={tf("loading")}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="sl-shimmer block h-[104px] rounded-card" />
        ))}
      </div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <span className="sl-shimmer block h-80 rounded-card" />
        <span className="sl-shimmer block h-80 rounded-card" />
      </div>
    </div>
  );
}
