"use client";

import { Calendar, Database, Download, FileClock, Info, PiggyBank, User, Users, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { formatAmount } from "@/features/accountability/queries";
import { ROLES } from "@/features/organizations/queries";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { formatDay } from "@/features/tasks/queries";
import { OVERFLOWS, useChangeFinanceSettings, useFinanceEvents, useFinanceSettings, useOpeningBalances, useSetFinanceEnabled, type FinanceSettings, type FinanceSettingsIn, type Overflow } from "../queries";
import { ConfirmDialog, useMoney } from "./bits";

/** Écran 23 : activation du module, plafond, excédent, répartition et reprise de l'historique. */
export function FinanceSettingsPage() {
  const tf = useTranslations("financeSettings");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const settings = useFinanceSettings(orgId);
  if (settings.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(settings.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => settings.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!settings.data)
    return (
      <div aria-busy="true" aria-label={tf("loading")} className="space-y-4">
        <span className="sl-shimmer block h-28 rounded-card" />
        <span className="sl-shimmer block h-40 rounded-card" />
        <span className="sl-shimmer block h-28 rounded-card" />
      </div>
    );
  // La clé remonte le formulaire après chaque enregistrement : il repart des valeurs en vigueur.
  const s = settings.data;
  return <SettingsForm key={`${s.monthly_cap}-${s.overflow}-${s.fund_share_pct}-${s.enabled}`} settings={s} />;
}

function SettingsForm({ settings }: { settings: FinanceSettings }) {
  const tf = useTranslations("financeSettings");
  const tc = useTranslations("common");
  const { orgId, isAdmin } = useWorkspace();
  const toast = useToast();
  const money = useMoney();
  const save = useChangeFinanceSettings(orgId);
  const root = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState<number | null>(settings.monthly_cap ?? null);
  const [capText, setCapText] = useState(settings.monthly_cap ? String(settings.monthly_cap) : "50000");
  const [overflow, setOverflow] = useState<Overflow>(settings.overflow);
  const [fund, setFund] = useState(settings.fund_share_pct);
  const readOnly = !isAdmin;
  const value: FinanceSettingsIn = { monthly_cap: cap, overflow, fund_share_pct: fund };
  const dirty = cap !== (settings.monthly_cap ?? null) || overflow !== settings.overflow || fund !== settings.fund_share_pct;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".fs-card", { autoAlpha: 0, y: 14, duration: 0.4, stagger: 0.08 })
        .from(".fs-foot", { autoAlpha: 0, y: 16, duration: 0.35 }, 0.3);
    },
    { scope: root },
  );
  // L'exemple chiffré change avec le mode d'excédent : il se remet en avant (spec 23).
  const example = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (example.current && !prefersReducedMotion()) gsap.fromTo(example.current, { backgroundColor: "#DBEAFE" }, { backgroundColor: "#EFF6FF", duration: 0.5, ease: "power2.out" });
  }, { dependencies: [overflow, cap] });

  const sampleCap = cap ?? 50_000;
  const sample = Math.round((sampleCap * 1.3) / 1000) * 1000;
  return (
    <div ref={root} className="space-y-5 pb-24">
      <ModuleCard settings={settings} />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="fs-card rounded-card border border-line bg-surface p-5" aria-labelledby="fs-cap">
          <h2 id="fs-cap" className="flex items-center gap-2 text-[17px] font-semibold text-ink">
            <Wallet className="size-5 text-brand" aria-hidden />
            {tf("cap.title")}
          </h2>
          <p className="mt-0.5 text-[13.5px] text-ink-2">{tf("cap.detail")}</p>
          <div role="radiogroup" aria-labelledby="fs-cap" className="mt-4 space-y-2.5">
            <label className="flex h-9 items-center gap-2.5 text-[14.5px] text-ink">
              <input type="radio" name="cap" disabled={readOnly} checked={cap === null} onChange={() => setCap(null)} className="size-4 accent-brand" />
              {tf("cap.none")}
            </label>
            <label className="flex items-center gap-2.5 text-[14.5px] text-ink">
              <input type="radio" name="cap" disabled={readOnly} checked={cap !== null} onChange={() => setCap(Number(capText) || 50_000)} className="size-4 accent-brand" />
              {tf("cap.amount")}
              <span className="relative">
                <input
                  inputMode="numeric"
                  aria-label={tf("cap.amount")}
                  disabled={readOnly || cap === null}
                  value={capText}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setCapText(digits);
                    if (Number(digits) > 0) setCap(Number(digits));
                  }}
                  className="h-10 w-48 rounded-input border border-line bg-surface pr-14 pl-3 text-[14.5px] text-ink tabular-nums outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] disabled:opacity-60"
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13px] text-ink-2">{tc("currency")}</span>
              </span>
            </label>
          </div>
        </section>

        <section className="fs-card rounded-card border border-line bg-surface p-5" aria-labelledby="fs-overflow">
          <h2 id="fs-overflow" className="flex items-center gap-2 text-[17px] font-semibold text-ink">
            <FileClock className="size-5 text-brand" aria-hidden />
            {tf("overflow.title")}
          </h2>
          <p className="mt-0.5 text-[13.5px] text-ink-2">{tf("overflow.detail")}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_200px]">
            <div role="radiogroup" aria-labelledby="fs-overflow" className="space-y-1">
              {OVERFLOWS.map((o) => (
                <label key={o} className="flex min-h-9 items-center gap-2.5 text-[14.5px] text-ink">
                  <input type="radio" name="overflow" disabled={readOnly || cap === null} checked={overflow === o} onChange={() => setOverflow(o)} className="size-4 accent-brand" />
                  {tf(`overflow.${o}`)}
                </label>
              ))}
            </div>
            <div ref={example} className="rounded-input bg-(--c-eff6ff) p-3 text-[12.5px] text-ink" aria-live="polite">
              <p className="font-semibold text-brand">{tf("overflow.example")}</p>
              {cap === null ? (
                <p className="mt-1">{tf("overflow.exampleNoCap", { amount: money(sample) })}</p>
              ) : (
                <p className="mt-1">{tf(`overflow.sample.${overflow}`, { total: money(sample), cap: money(sampleCap), rest: money(sample - sampleCap) })}</p>
              )}
            </div>
          </div>
        </section>
      </div>

      <section className="fs-card rounded-card border border-line bg-surface p-5" aria-labelledby="fs-split">
        <h2 id="fs-split" className="flex items-center gap-2 text-[17px] font-semibold text-ink">
          <PiggyBank className="size-5 text-brand" aria-hidden />
          {tf("split.title")}
        </h2>
        <p className="mt-0.5 text-[13.5px] text-ink-2">{tf("split.detail")}</p>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <p className="flex min-w-32 items-center gap-2.5 rounded-input border border-line px-3 py-2">
            <Wallet className="size-5 text-ink-2" aria-hidden />
            <span>
              <span className="block text-[12.5px] text-ink-2">{tf("split.fund")}</span>
              <span className="block text-[18px] font-bold text-ink tabular-nums">{`${fund}${tc("pct")}`}</span>
            </span>
          </p>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={fund}
            disabled={readOnly}
            onChange={(e) => setFund(Number(e.target.value))}
            aria-label={tf("split.fund")}
            aria-valuetext={`${fund}${tc("pct")}`}
            className="h-2 min-w-48 flex-1 cursor-pointer accent-brand"
          />
          <p className="flex min-w-32 items-center gap-2.5 rounded-input border border-line px-3 py-2">
            <Users className="size-5 text-ink-2" aria-hidden />
            <span>
              <span className="block text-[12.5px] text-ink-2">{tf("split.eligible")}</span>
              <span className="block text-[18px] font-bold text-ink tabular-nums">{`${100 - fund}${tc("pct")}`}</span>
            </span>
          </p>
        </div>
        <p className="mt-3 text-[13px] text-ink-2">{tf("split.rule")}</p>
      </section>

      {settings.enabled && isAdmin && <OpeningCard />}

      <footer className={`fs-foot fixed right-0 bottom-0 left-0 z-20 border-t bg-surface/95 px-6 py-3.5 backdrop-blur lg:left-[260px] ${dirty ? "border-(--c-bfdbfe) shadow-[0_-10px_30px_-18px_rgb(37_99_235/0.5)]" : "border-line"}`}>
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2">
          <p className="flex flex-1 items-center gap-2 text-[13px] text-ink-2">
            <Info className="size-4 shrink-0" aria-hidden />
            {readOnly ? tf("readOnly") : dirty ? tf("unsaved") : tf("note")}
          </p>
          {!readOnly && (
            <div className="flex gap-2">
              <Button
                variant="secondary"
                disabled={!dirty}
                onClick={() => (setCap(settings.monthly_cap ?? null), setOverflow(settings.overflow), setFund(settings.fund_share_pct))}
              >
                {tc("cancel")}
              </Button>
              <Button disabled={!dirty} loading={save.isPending} onClick={() => save.mutate(value, { onSuccess: () => toast(tf("saved")), onError: (e) => toast(errorMessage(e), "error") })}>
                {tf("save")}
              </Button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

function ModuleCard({ settings }: { settings: FinanceSettings }) {
  const tf = useTranslations("financeSettings.module");
  const { orgId, isAdmin } = useWorkspace();
  const toast = useToast();
  const toggle = useSetFinanceEnabled(orgId);
  const [asking, setAsking] = useState<null | "enable" | "disable">(null);
  const [accepted, setAccepted] = useState(false);
  const on = settings.enabled;
  return (
    <section className="fs-card flex flex-wrap items-start gap-5 rounded-card border border-line bg-surface p-5" aria-labelledby="fs-module">
      <span className="grid size-12 shrink-0 place-items-center rounded-card bg-(--c-eff6ff) text-brand">
        <Database className="size-6" aria-hidden />
      </span>
      <div className="min-w-64 flex-1">
        <h2 id="fs-module" className="text-[19px] font-semibold text-ink">
          {tf("title")}
        </h2>
        <p className="mt-0.5 text-[14px] text-ink-2">{tf("detail")}</p>
        <p className="mt-2 text-[13.5px] text-ink">{tf("terms")}</p>
      </div>
      <div className="min-w-60 space-y-2 border-line text-[13.5px] text-ink lg:border-l lg:pl-5">
        <label className="flex items-center gap-3">
          <span className="font-medium">{tf("status")}</span>
          <span className="relative">
            <input
              type="checkbox"
              role="switch"
              checked={on}
              disabled={!isAdmin || toggle.isPending}
              onChange={() => (setAccepted(false), setAsking(on ? "disable" : "enable"))}
              className="peer sr-only"
            />
            <span className="block h-6 w-11 rounded-full bg-(--c-cbd5e1) transition-colors duration-200 peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 peer-disabled:opacity-60" />
            <span className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-[translate,scale,rotate] duration-200 ease-out ${on ? "translate-x-5" : ""}`} />
          </span>
          <span className={`rounded-full px-2 py-0.5 text-[12.5px] font-semibold ${on ? "bg-(--c-ecfdf5) text-(--c-047857)" : "bg-surface-2 text-ink-2"}`}>{tf(on ? "on" : "off")}</span>
        </label>
        {on && settings.terms_accepted_at && (
          <p className="flex items-center gap-2 text-ink-2">
            <Calendar className="size-4" aria-hidden />
            {tf("since", { date: formatDay(settings.terms_accepted_at.slice(0, 10)) })}
          </p>
        )}
        {!isAdmin && (
          <p className="flex items-center gap-2 text-ink-2">
            <User className="size-4" aria-hidden />
            {tf("adminOnly")}
          </p>
        )}
      </div>
      {asking && (
        <ConfirmDialog
          title={tf(`${asking}.title`)}
          body={tf(`${asking}.body`)}
          confirm={tf(`${asking}.action`)}
          loading={toggle.isPending}
          onCancel={() => setAsking(null)}
          onConfirm={() => {
            if (asking === "enable" && !accepted) return;
            toggle.mutate(asking === "enable", {
              onSuccess: () => (setAsking(null), toast(tf(`${asking}.done`))),
              onError: (e) => (setAsking(null), toast(errorMessage(e), "error")),
            });
          }}
        >
          {asking === "enable" && (
            <label className="mt-4 flex items-start gap-2.5 rounded-input border border-line p-3 text-[13.5px] text-ink">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} className="mt-0.5 size-4 accent-brand" />
              {tf("accept")}
            </label>
          )}
        </ConfirmDialog>
      )}
    </section>
  );
}

/** Reprise de l'historique Notion : une seule fois par personne, avant toute écriture. */
function OpeningCard() {
  const tf = useTranslations("financeSettings.opening");
  const tr = useTranslations("labels.role");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const events = useFinanceEvents(orgId);
  const toast = useToast();
  const opening = useOpeningBalances(orgId);
  const [values, setValues] = useState<Record<string, { debt: string; pending: string }>>({});
  const started = new Set((events.data ?? []).map((e) => e.person_id));
  const rows = Object.entries(values)
    .map(([person_id, v]) => ({ person_id, debt: Number(v.debt || 0), pending: Number(v.pending || 0) }))
    .filter((r) => !started.has(r.person_id) && (r.debt > 0 || r.pending > 0));
  const set = (id: string, field: "debt" | "pending", raw: string) =>
    setValues((all) => ({ ...all, [id]: { ...(all[id] ?? { debt: "", pending: "" }), [field]: raw.replace(/\D/g, "").slice(0, 10) } }));

  return (
    <section className="fs-card rounded-card border border-line bg-surface p-5" aria-labelledby="fs-opening">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="fs-opening" className="text-[17px] font-semibold text-ink">
            {tf("title")}
          </h2>
          <p className="mt-0.5 text-[13.5px] text-ink-2">{tf("detail")}</p>
        </div>
        <Button
          variant="secondary"
          disabled={!rows.length}
          loading={opening.isPending}
          onClick={() =>
            opening.mutate(
              { balances: rows, reference: tf("reference") },
              { onSuccess: () => (setValues({}), toast(tf("done", { n: rows.length }))), onError: (e) => toast(errorMessage(e), "error") },
            )
          }
        >
          <Download className="size-4" aria-hidden />
          {tf("import")}
        </Button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-input border border-line">
        <table className="w-full min-w-[640px] text-[14px]">
          <thead>
            <tr className="bg-surface-2 text-left text-[13px] font-semibold text-ink-2">
              <th className="px-3 py-2.5">{tf("member")}</th>
              <th className="px-3 py-2.5">{tf("role")}</th>
              <th className="px-3 py-2.5">{tf("debt")}</th>
              <th className="px-3 py-2.5">{tf("pending")}</th>
            </tr>
          </thead>
          <tbody>
            {people.members.map((m) => {
              const done = started.has(m.user_id);
              return (
                <tr key={m.user_id} className="border-t border-line">
                  <td className="px-3 py-2.5">
                    <span className="flex items-center gap-2.5 font-medium text-ink">
                      <Avatar name={m.full_name} size={30} />
                      {m.full_name}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-ink-2">{m.roles.filter((r) => ROLES.includes(r)).map((r) => tr(r)).join(", ")}</td>
                  {(["debt", "pending"] as const).map((field) => (
                    <td key={field} className="px-3 py-2">
                      {done ? (
                        <span className="text-[13px] text-ink-2">{tf("alreadySet")}</span>
                      ) : (
                        <input
                          inputMode="numeric"
                          aria-label={`${tf(field)} — ${m.full_name}`}
                          value={values[m.user_id]?.[field] ?? ""}
                          placeholder="0"
                          onChange={(e) => set(m.user_id, field, e.target.value)}
                          className={`h-9 w-full rounded-input border px-2.5 text-[14px] text-ink tabular-nums outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] ${field === "pending" && Number(values[m.user_id]?.pending) ? "border-(--c-fde68a) bg-(--c-fffbeb)" : "border-line bg-surface"}`}
                        />
                      )}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[12.5px] text-ink-2">{tf("hint", { example: formatAmount(15000) })}</p>
    </section>
  );
}
