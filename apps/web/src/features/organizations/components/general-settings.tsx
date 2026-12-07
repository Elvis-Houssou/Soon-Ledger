"use client";

import { Building2, CalendarDays, CalendarX2, Info, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { intlLocale } from "@/i18n/client-locale";
import { errorMessage } from "@/lib/api";
import { formatDay } from "@/features/tasks/queries";
import { useOrganization, useUpdateOrganization } from "../queries";

type Org = NonNullable<ReturnType<typeof useOrganization>["data"]>;
type Draft = Pick<Org, "name" | "timezone" | "currency" | "working_days" | "holidays">;
const FIELDS = ["name", "timezone", "currency", "working_days", "holidays"] as const;
const CURRENCIES = ["XOF", "XAF", "EUR", "USD", "GBP", "CAD", "MAD", "NGN", "GHS"];

const pick = (o: Draft): Draft => ({ name: o.name, timezone: o.timezone, currency: o.currency, working_days: o.working_days, holidays: o.holidays });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Écran 30 : nom, fuseau, devise, jours ouvrés et jours fériés de l'organisation. */
export function GeneralSettings() {
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const org = useOrganization(orgId);
  if (org.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(org.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => org.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!org.data)
    return (
      <div aria-busy="true" aria-label={tc("loading")} className="space-y-5">
        <span className="sl-shimmer block h-8 w-72 rounded" />
        {[0, 1, 2].map((i) => (
          <span key={i} className="sl-shimmer block h-44 rounded-card" />
        ))}
      </div>
    );
  return <Form org={org.data} />;
}

function Form({ org }: { org: Org }) {
  const t = useTranslations("general");
  const tc = useTranslations("common");
  const { orgId, isAdmin } = useWorkspace();
  const update = useUpdateOrganization(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const [base, setBase] = useState<Draft>(() => pick(org));
  const [d, setD] = useState<Draft>(base);
  const [newDay, setNewDay] = useState("");
  const [dayError, setDayError] = useState<"required" | "duplicate" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const changed = FIELDS.filter((f) => !same(d[f], base[f]));
  const dirty = changed.length > 0;
  const tooShort = d.name.trim().length < 2;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".gs-title", { autoAlpha: 0, y: 12, duration: 0.3 }, 0.13)
        .from(".gs-card", { autoAlpha: 0, y: 14, duration: 0.35, stagger: 0.05, clearProps: "transform" }, 0.23)
        .from(".gs-field", { autoAlpha: 0, y: 5, duration: 0.22, stagger: 0.03, ease: "power2.out" }, 0.32)
        .from(".gs-day", { autoAlpha: 0, scale: 0.92, duration: 0.2, stagger: 0.03, ease: "power2.out" }, 0.4)
        .from(".gs-holiday", { autoAlpha: 0, x: 8, duration: 0.22, stagger: 0.035, ease: "power2.out" }, 0.42);
    },
    { scope: root },
  );

  // Pied de page : apparaît à la première modification, disparaît quand tout revient à l'état enregistré.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      gsap.to(".gs-foot", dirty ? { autoAlpha: 1, y: 0, duration: reduce ? 0.1 : 0.28, ease: "power3.out" } : { autoAlpha: 0, y: reduce ? 0 : 10, duration: reduce ? 0.1 : 0.2, ease: "power2.in" });
    },
    { scope: root, dependencies: [dirty] },
  );
  useGSAP(
    () => {
      if (changed.length && !prefersReducedMotion()) gsap.fromTo(".gs-count", { scale: 0.85 }, { scale: 1, duration: 0.18, ease: "back.out(1.3)" });
    },
    { scope: root, dependencies: [changed.length] },
  );
  // Les lignes de jours fériés glissent vers leur nouvelle place (ajout trié, retrait, annulation).
  useGSAP(
    () => {
      if (!flip.current) return;
      Flip.from(flip.current, {
        duration: 0.25,
        ease: "power2.out",
        targets: ".gs-holiday",
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power3.out" }),
      });
      flip.current = null;
    },
    { scope: root, dependencies: [d.holidays] },
  );

  const setHolidays = (holidays: string[]) => {
    if (!prefersReducedMotion()) flip.current = Flip.getState(root.current?.querySelectorAll(".gs-holiday") ?? []);
    setD((cur) => ({ ...cur, holidays }));
  };
  const add = () => {
    if (!newDay) return setDayError("required");
    if (d.holidays.includes(newDay)) return setDayError("duplicate");
    setHolidays([...d.holidays, newDay].sort());
    setNewDay("");
    setDayError(null);
  };
  const remove = (day: string, row: HTMLElement | null) => {
    if (prefersReducedMotion() || !row) return setHolidays(d.holidays.filter((x) => x !== day));
    gsap.to(row, { x: 10, autoAlpha: 0, duration: 0.18, ease: "power2.in", onComplete: () => setHolidays(d.holidays.filter((x) => x !== day)) });
  };
  const toggleDay = (n: number, el: HTMLElement) => {
    const days = d.working_days.includes(n) ? d.working_days.filter((x) => x !== n) : [...d.working_days, n].sort();
    setD({ ...d, working_days: days });
    if (!prefersReducedMotion()) gsap.fromTo(el, { scale: 0.96 }, { scale: 1, duration: 0.22, ease: "back.out(1.2)" });
  };
  const cancel = () => {
    if (!same(d.holidays, base.holidays)) setHolidays(base.holidays);
    setD(base);
    setNewDay("");
    setDayError(null);
    setError(null);
  };
  const save = () => {
    if (tooShort) return setError(t("nameRequired"));
    if (!d.working_days.length) return setError(t("noDays"));
    // Seuls les champs modifiés partent : le journal d'audit ne garde que les vrais changements.
    const body = Object.fromEntries(changed.map((f) => [f, f === "name" ? d.name.trim() : d[f]]));
    update.mutate(body, {
      onSuccess: (o) => {
        const next = pick(o);
        setBase(next);
        setD(next);
        setError(null);
        toast(t("saved"));
      },
      onError: (e) => {
        setError(errorMessage(e));
        toast(errorMessage(e), "error");
      },
    });
  };

  const weekday = new Intl.DateTimeFormat(intlLocale(), { weekday: "short" });
  // Le 5 janvier 2026 est un lundi : jour n (1 = lundi) = 4 + n.
  const dayName = (n: number) => weekday.format(new Date(2026, 0, 4 + n));
  const currencyName = new Intl.DisplayNames(intlLocale(), { type: "currency" });
  const currencies = [...new Set([...CURRENCIES, d.currency])].map((c) => ({ value: c, label: `${c} · ${currencyName.of(c) ?? c}` }));
  const zones = [...new Set([...Intl.supportedValuesOf("timeZone"), d.timezone])].sort();
  const input = "h-11 w-full rounded-input border border-line bg-surface px-3.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-150 hover:border-(--c-94a3b8) focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] disabled:bg-bg disabled:text-ink-2 disabled:hover:border-line";

  return (
    <div ref={root} className="pb-28">
      <div className="gs-title">
        <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{t("title")}</h1>
        <p className="mt-1 text-[15px] text-ink-2">{t(isAdmin ? "subtitle" : "readOnly")}</p>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-input border border-(--c-fecaca) bg-(--c-fef2f2) px-3 py-2.5 text-[14px] text-danger">
          {error}
        </p>
      )}

      <fieldset disabled={!isAdmin || update.isPending} className="mt-6 grid gap-5 xl:grid-cols-2">
        <Card icon={Building2} title={t("organization")}>
          <label className="gs-field block">
            <span className="mb-1.5 block text-[14px] font-semibold text-ink">{t("name")}</span>
            <input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} maxLength={200} aria-invalid={tooShort} className={input} />
          </label>
          <label className="gs-field block">
            <span className="mb-1.5 block text-[14px] font-semibold text-ink">{t("slug")}</span>
            <input value={org.slug} disabled readOnly className={`${input} font-mono text-[14px]`} />
            <span className="mt-1.5 block text-[13px] text-ink-2">{t("slugHint")}</span>
          </label>
        </Card>

        <Card icon={CalendarDays} title={t("calendar")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="gs-field block">
              <span className="mb-1.5 block text-[14px] font-semibold text-ink">{t("timezone")}</span>
              {/* shortcut: select natif pour ~400 fuseaux (recherche au clavier), passer à une liste filtrable si les retours le demandent */}
              <select value={d.timezone} onChange={(e) => setD({ ...d, timezone: e.target.value })} className={`${input} pr-8`}>
                {zones.map((z) => (
                  <option key={z} value={z}>
                    {z.replaceAll("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <div className="gs-field">
              <span className="mb-1.5 block text-[14px] font-semibold text-ink">{t("currency")}</span>
              <SelectMenu value={d.currency} options={currencies} onChange={(c) => setD({ ...d, currency: c })} label={t("currency")} disabled={!isAdmin || update.isPending} className="w-full" buttonClassName="h-11 w-full" />
            </div>
          </div>
          <div className="gs-field">
            <p id="gs-days" className="mb-2 text-[14px] font-semibold text-ink">
              {t("workingDays")}
            </p>
            <div role="group" aria-labelledby="gs-days" className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => {
                const on = d.working_days.includes(n);
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={on}
                    onClick={(e) => toggleDay(n, e.currentTarget)}
                    className={`gs-day h-10 min-w-12 rounded-full px-3 text-[14px] font-medium capitalize transition-[background-color,color,translate,scale,rotate] duration-200 enabled:hover:scale-105 disabled:opacity-70 ${on ? "bg-brand text-white" : "bg-(--c-f1f5f9) text-ink"}`}
                  >
                    {dayName(n)}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[13px] text-ink-2">{t("workingDaysHint")}</p>
          </div>
        </Card>

        <Card icon={CalendarX2} title={t("holidays")} className="xl:col-span-2">
          <p className="gs-field flex items-start gap-2 text-[13.5px] text-ink-2">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("holidaysHint")}
          </p>
          {d.holidays.length ? (
            <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {d.holidays.map((day) => (
                <li key={day} data-flip-id={day} className="gs-holiday group flex items-center gap-3 rounded-input border border-line px-3.5 py-2.5 transition-colors duration-150 hover:bg-(--c-f8fbff)">
                  <CalendarDays className="size-4 text-ink-2 transition-colors group-hover:text-brand" aria-hidden />
                  <span className="flex-1 text-[14.5px] text-ink first-letter:uppercase">{formatDay(day)}</span>
                  {isAdmin && (
                    <button
                      type="button"
                      aria-label={t("remove", { date: formatDay(day) })}
                      onClick={(e) => remove(day, e.currentTarget.closest("li"))}
                      className="grid size-7 place-items-center rounded-md text-ink-2 transition-[background-color,translate,scale,rotate] duration-150 hover:bg-(--c-e2e8f0) hover:text-ink active:scale-90"
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="gs-field rounded-input border border-dashed border-line px-4 py-5 text-center text-[14px] text-ink-2">{t("noHolidays")}</p>
          )}
          {isAdmin && (
            <div className="gs-field">
              <div className="flex flex-wrap items-start gap-2">
                <input
                  type="date"
                  value={newDay}
                  onChange={(e) => (setNewDay(e.target.value), setDayError(null))}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), add())}
                  aria-label={t("newHoliday")}
                  aria-invalid={!!dayError}
                  aria-describedby={dayError ? "gs-day-error" : undefined}
                  className={`${input} w-auto min-w-48 ${dayError ? "border-danger" : ""}`}
                />
                <Button variant="secondary" onClick={add} className="h-11 active:scale-[0.96]">
                  <Plus className="size-4" aria-hidden />
                  {t("add")}
                </Button>
              </div>
              {dayError && (
                <p id="gs-day-error" className="mt-1.5 text-[13px] text-danger">
                  {t(dayError === "required" ? "dayRequired" : "dayDuplicate")}
                </p>
              )}
            </div>
          )}
        </Card>
      </fieldset>

      {isAdmin && (
        <footer style={{ visibility: "hidden", opacity: 0 }} className="gs-foot fixed right-0 bottom-0 left-0 z-20 border-t border-(--c-bfdbfe) bg-surface/95 px-6 py-3.5 shadow-[0_-10px_30px_-18px_rgb(37_99_235/0.5)] backdrop-blur lg:left-[260px]">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2">
            <p aria-live="polite" className="flex flex-1 items-center gap-2 text-[14px] text-ink">
              <Info className="size-4 text-brand" aria-hidden />
              {t.rich("unsaved", { count: changed.length, b: (c: ReactNode) => <strong className="gs-count inline-block font-semibold">{c}</strong> })}
            </p>
            <div className="flex gap-2.5">
              <Button variant="secondary" disabled={update.isPending} onClick={cancel}>
                {tc("cancel")}
              </Button>
              <Button loading={update.isPending} onClick={save} className="active:scale-[0.97]">
                {t("save")}
              </Button>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}

function Card({ icon: Icon, title, className = "", children }: { icon: typeof Info; title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`gs-card min-w-0 space-y-4 rounded-card border border-line bg-surface p-5 sm:p-6 ${className}`}>
      <h2 className="flex items-center gap-2.5 border-b border-line pb-3 text-[17px] font-semibold text-ink">
        <Icon className="size-5 text-ink-2" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}
