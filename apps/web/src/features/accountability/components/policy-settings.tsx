"use client";

import { Check, Clock3, Eye, FileText, Gauge, Info, Layers, Leaf, SlidersHorizontal, TriangleAlert, Users, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { formatDay } from "@/features/tasks/queries";
import { CONSEQUENCES, TEMPLATES, useChangePolicy, usePolicy, type Consequence, type PolicySettings as Settings, type Template } from "../queries";

const TEMPLATE_ICONS: Record<Template, LucideIcon> = { strict: Users, balanced: Gauge, flexible: Leaf, custom: SlidersHorizontal };
type Key = keyof Settings;

/** Écran 20 : modèle de politique et réglages ; chaque enregistrement crée une nouvelle version. */
export function PolicySettings() {
  const t = useTranslations("policy");
  const tc = useTranslations("common");
  const { orgId, isAdmin } = useWorkspace();
  const query = usePolicy(orgId);
  const data = query.data;
  if (query.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(query.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => query.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!data) return <PolicySkeleton label={t("loading")} />;
  // La clé remet le formulaire à zéro quand une nouvelle version arrive.
  return <PolicyForm key={data.current.version} overview={data} readOnly={!isAdmin} />;
}

function PolicyForm({ overview, readOnly }: { overview: NonNullable<ReturnType<typeof usePolicy>["data"]>; readOnly: boolean }) {
  const t = useTranslations("policy");
  const tc = useTranslations("common");
  const tl = useTranslations("labels");
  const { orgId } = useWorkspace();
  const change = useChangePolicy(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const templates = overview.templates as Record<Template, Settings>;
  const [template, setTemplate] = useState<Template>(overview.current.template);
  const [s, setS] = useState<Settings>(overview.current.settings);
  const [error, setError] = useState<string | null>(null);
  const dirty = template !== overview.current.template || JSON.stringify(s) !== JSON.stringify(overview.current.settings);
  const disabled = readOnly || change.isPending;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".ps-title", { autoAlpha: 0, y: 12, duration: 0.4 }, 0.08)
        .from(".ps-sub", { autoAlpha: 0, y: 8, duration: 0.3 }, 0.15)
        .from(".ps-card", { autoAlpha: 0, y: 14, duration: 0.35, stagger: 0.06, clearProps: "transform" }, 0.2)
        .from(".ps-section", { autoAlpha: 0, y: 14, duration: 0.35, stagger: 0.05, clearProps: "transform" }, 0.35)
        .from(".ps-foot", { autoAlpha: 0, y: 16, duration: 0.35 }, 0.5);
    },
    { scope: root },
  );

  // Le pied de page signale les modifications non enregistrées (léger rehaussement).
  useGSAP(
    () => {
      if (!dirty || prefersReducedMotion()) return;
      gsap.fromTo(".ps-foot", { y: 4 }, { y: 0, duration: 0.3, ease: "back.out(1.6)" });
    },
    { scope: root, dependencies: [dirty] },
  );

  /** Les champs modifiés par un modèle s'éclairent brièvement. */
  const flash = (keys: Key[]) => {
    if (prefersReducedMotion() || !keys.length) return;
    requestAnimationFrame(() => {
      const els = keys.flatMap((k) => [...(root.current?.querySelectorAll(`[data-key="${k}"]`) ?? [])]);
      gsap.fromTo(els, { backgroundColor: "#DBEAFE" }, { backgroundColor: "rgba(219,234,254,0)", duration: 0.9, ease: "power2.out", stagger: 0.03 });
    });
  };

  const pickTemplate = (next: Template) => {
    if (disabled) return;
    setTemplate(next);
    if (next === "custom") return;
    const preset = templates[next];
    flash((Object.keys(preset) as Key[]).filter((k) => JSON.stringify(preset[k]) !== JSON.stringify(s[k])));
    setS(preset);
    setError(null);
    if (!prefersReducedMotion()) gsap.fromTo(`[data-template="${next}"] .ps-radio`, { scale: 0.6 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
  };
  // Un réglage modifié à la main fait passer en « Personnalisé ».
  const set = <K extends Key>(k: K, v: Settings[K]) => {
    setS((cur) => ({ ...cur, [k]: v }));
    setTemplate("custom");
    setError(null);
  };
  const toggleConsequence = (c: Consequence) => set("consequences", s.consequences.includes(c) ? s.consequences.filter((x) => x !== c) : [...s.consequences, c]);

  const save = () => {
    if (!s.consequences.length) return setError(t("errConsequences"));
    if (s.warning_first && !s.consequences.includes("warning")) return setError(t("errWarningFirst"));
    change.mutate(
      { template, settings: template === "custom" ? s : null },
      {
        onSuccess: (o) => toast(t("saved", { n: o.current.version })),
        onError: (e) => setError(errorMessage(e)),
      },
    );
  };

  const cur = overview.current;
  return (
    <div ref={root} className="pb-28">
      <h1 className="ps-title text-[28px] font-bold tracking-[-0.02em] text-ink">{t("title")}</h1>
      <p className="ps-sub mt-1 text-[15px] text-ink-2">{t(readOnly ? "subtitleReadOnly" : "subtitle")}</p>

      <div role="radiogroup" aria-label={t("template")} className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {TEMPLATES.map((key) => {
          const Icon = TEMPLATE_ICONS[key];
          const active = template === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              data-template={key}
              disabled={disabled && !active}
              onClick={() => pickTemplate(key)}
              className={`ps-card relative rounded-card border-2 bg-surface p-4 text-left transition-[border-color,box-shadow,translate,scale,rotate] duration-200 enabled:hover:-translate-y-0.5 enabled:hover:shadow-[0_8px_20px_-12px_rgb(15_23_42/0.3)] ${active ? "border-brand bg-(--c-f8fbff)" : "border-line"} disabled:opacity-60`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="size-5 text-brand" aria-hidden />
                <span className="flex-1 text-[16px] font-semibold text-ink">{t(`templates.${key}.name`)}</span>
                <span className={`grid size-5 place-items-center rounded-full border-2 ${active ? "border-brand" : "border-(--c-cbd5e1)"}`} aria-hidden>
                  {active && <span className="ps-radio size-2.5 rounded-full bg-brand" />}
                </span>
              </span>
              {key === "balanced" && <span className="mt-1 inline-block rounded-md bg-(--c-dbeafe) px-2 py-0.5 text-[12px] font-medium text-(--c-1d4ed8)">{t("default")}</span>}
              <ul className="mt-2.5 space-y-1.5">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex items-start gap-2 text-[13.5px] text-ink-2">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-ink-2" aria-hidden />
                    {t(`templates.${key}.points.${i}`)}
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-input border border-(--c-fde68a) bg-(--c-fffbeb) px-3 py-2.5 text-[14px] text-warning-text">
          {error}
        </p>
      )}

      <fieldset disabled={disabled} className="mt-5 grid gap-4 lg:grid-cols-3">
        <Section icon={TriangleAlert} title={t("warning.title")}>
          <Toggle k="warning_first" label={t("warning.first")} hint={t("warning.firstHint")} checked={s.warning_first} onChange={(v) => set("warning_first", v)} />
          <Choice
            k="warning_scope"
            label={t("warning.scope")}
            value={s.warning_scope}
            options={(["all", "category"] as const).map((v) => ({ value: v, label: t(`warning.scopes.${v}`) }))}
            onChange={(v) => set("warning_scope", v)}
          />
          <div data-key="warning_window" className="rounded-input">
            <p className="mb-1.5 text-[14px] font-semibold text-ink">{t("warning.window")}</p>
            {(["calendar_month", "days", "months"] as const).map((w) => (
              <label key={w} className="flex h-9 items-center gap-2.5 text-[14px] text-ink">
                <input type="radio" name="warning_window" checked={s.warning_window === w} onChange={() => set("warning_window", w)} className="size-4 accent-brand" />
                <span className="w-32">{t(`warning.windows.${w}`)}</span>
                {w !== "calendar_month" && s.warning_window === w && (
                  <NumberInput
                    label={t(`warning.windows.${w}`)}
                    value={s.warning_window_length}
                    min={1}
                    max={w === "days" ? 365 : 24}
                    suffix={t(w === "days" ? "units.days" : "units.months")}
                    onChange={(v) => set("warning_window_length", v)}
                  />
                )}
              </label>
            ))}
          </div>
        </Section>

        <Section icon={FileText} title={t("justification.title")}>
          <div data-key="justification_hours" className="rounded-input">
            <p className="mb-1.5 text-[14px] font-semibold text-ink">{t("justification.delay")}</p>
            <NumberInput label={t("justification.delay")} value={s.justification_hours} min={1} max={720} suffix={t("units.hours")} onChange={(v) => set("justification_hours", v)} />
          </div>
          <Choice
            k="justification_working_hours"
            label={t("justification.kind")}
            value={s.justification_working_hours ? "working" : "calendar"}
            options={(["calendar", "working"] as const).map((v) => ({ value: v, label: t(`justification.kinds.${v}`) }))}
            onChange={(v) => set("justification_working_hours", v === "working")}
          />
          <Toggle k="suspend_during_absence" label={t("justification.suspend")} hint={t("justification.suspendHint")} checked={s.suspend_during_absence} onChange={(v) => set("suspend_during_absence", v)} />
        </Section>

        <Section icon={Clock3} title={t("late.title")}>
          <div data-key="grace_days" className="rounded-input">
            <p className="mb-1.5 text-[14px] font-semibold text-ink">{t("late.grace")}</p>
            <NumberInput label={t("late.grace")} value={s.grace_days} min={0} max={30} suffix={t("units.workingDays", { count: s.grace_days })} onChange={(v) => set("grace_days", v)} />
            <p className="mt-1.5 text-[13px] text-ink-2">{t(s.grace_days ? "late.graceHint" : "late.noGraceHint", { count: s.grace_days })}</p>
          </div>
          <Toggle k="non_cumulative" label={t("late.nonCumulative")} hint={t("late.nonCumulativeHint")} checked={s.non_cumulative} onChange={(v) => set("non_cumulative", v)} />
        </Section>

        <Section icon={Users} title={t("decision.title")}>
          {(["deciders_warning", "deciders_fine"] as const).map((k) => (
            <div key={k} data-key={k} className="flex items-center justify-between gap-3 rounded-input">
              <span className="text-[14px] font-semibold text-ink">{t(`decision.${k}`)}</span>
              <NumberInput label={t(`decision.${k}`)} value={s[k]} min={1} max={2} onChange={(v) => set(k, v)} />
            </div>
          ))}
          <p className="flex items-start gap-2 rounded-input bg-(--c-eff6ff) px-3 py-2 text-[13px] text-(--c-1e3a8a)">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("decision.excluded")}
          </p>
        </Section>

        <Section icon={Layers} title={t("consequences.title")}>
          <p className="text-[13.5px] text-ink-2">{t("consequences.hint")}</p>
          <div data-key="consequences" className="space-y-1 rounded-input">
            {CONSEQUENCES.map((c) => (
              <label key={c} className="flex h-9 items-center gap-2.5 text-[14px] text-ink">
                <input type="checkbox" checked={s.consequences.includes(c)} onChange={() => toggleConsequence(c)} className="size-4 rounded accent-brand" />
                {tl(`breachOutcome.${c}`)}
                {c === "fine" && <span className="rounded-md bg-(--c-eff6ff) px-2 py-0.5 text-[12px] text-(--c-1d4ed8)">{t("consequences.finance")}</span>}
              </label>
            ))}
          </div>
        </Section>

        <Section icon={Eye} title={t("visibility.title")}>
          <p className="text-[13.5px] text-ink-2">{t("visibility.hint")}</p>
          <div data-key="visibility" className="space-y-2 rounded-input">
            {(["involved", "team"] as const).map((v) => (
              <label key={v} className="flex items-start gap-2.5">
                <input type="radio" name="visibility" checked={s.visibility === v} onChange={() => set("visibility", v)} className="mt-1 size-4 accent-brand" />
                <span>
                  <span className="block text-[14px] font-semibold text-ink">{t(`visibility.${v}`)}</span>
                  <span className="block text-[13px] text-ink-2">{t(`visibility.${v}Hint`)}</span>
                </span>
              </label>
            ))}
          </div>
        </Section>
      </fieldset>

      <footer className={`ps-foot fixed right-0 bottom-0 left-0 z-20 border-t bg-surface/95 px-6 py-3.5 backdrop-blur transition-[border-color,box-shadow] duration-200 lg:left-[260px] ${dirty ? "border-(--c-bfdbfe) shadow-[0_-10px_30px_-18px_rgb(37_99_235/0.5)]" : "border-line"}`}>
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-2">
          <p className="flex items-center gap-2 text-[14px] text-ink">
            <Layers className="size-4 text-ink-2" aria-hidden />
            {cur.effective_from ? (
              t.rich("version", { n: cur.version, date: formatDay(cur.effective_from.slice(0, 10)), b: (c: ReactNode) => <strong className="font-semibold">{c}</strong> })
            ) : (
              t("defaultVersion")
            )}
          </p>
          <p className="flex flex-1 items-center gap-2 text-[13px] text-ink-2">
            <Info className="size-4 shrink-0" aria-hidden />
            {dirty ? t("unsaved") : t("versionNote")}
          </p>
          {!readOnly && (
            <div className="flex gap-2.5">
              <Button variant="secondary" disabled={!dirty || change.isPending} onClick={() => (setS(cur.settings), setTemplate(cur.template), setError(null))}>
                {tc("cancel")}
              </Button>
              <Button disabled={!dirty} loading={change.isPending} onClick={save} className="active:scale-[0.97]">
                {t("save")}
              </Button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="ps-section min-w-0 space-y-4 rounded-card border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2.5 border-b border-line pb-3 text-[17px] font-semibold text-ink">
        <Icon className="size-5 text-ink-2" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Toggle({ k, label, hint, checked, onChange }: { k: Key; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const knob = useRef<HTMLSpanElement>(null);
  return (
    <label data-key={k} className="flex cursor-pointer items-start justify-between gap-4 rounded-input">
      <span>
        <span className="block text-[14px] font-semibold text-ink">{label}</span>
        {hint && <span className="block text-[13px] text-ink-2">{hint}</span>}
      </span>
      <span className="relative mt-0.5 shrink-0">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          onChange={(e) => {
            onChange(e.target.checked);
            if (!prefersReducedMotion()) gsap.fromTo(knob.current, { scaleX: 1.25 }, { scaleX: 1, duration: 0.25, ease: "power2.out" });
          }}
          className="peer sr-only"
        />
        <span className="block h-6 w-11 rounded-full bg-(--c-cbd5e1) transition-colors duration-200 peer-checked:bg-brand peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2" />
        <span ref={knob} className={`absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-[translate,scale,rotate] duration-200 ease-out ${checked ? "translate-x-5" : ""}`} />
      </span>
    </label>
  );
}

function Choice<T extends string>({ k, label, value, options, onChange }: { k: Key; label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div data-key={k} role="radiogroup" aria-label={label} className="rounded-input">
      <p className="mb-1.5 text-[14px] font-semibold text-ink">{label}</p>
      <div className="flex flex-wrap gap-x-6 gap-y-1">
        {options.map((o) => (
          <label key={o.value} className="flex h-8 items-center gap-2 text-[14px] text-ink">
            <input type="radio" name={k} checked={value === o.value} onChange={() => onChange(o.value)} className="size-4 accent-brand" />
            {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}

function NumberInput({ label, value, min, max, suffix, onChange }: { label: string; value: number; min: number; max: number; suffix?: string; onChange: (v: number) => void }) {
  return (
    <span className="inline-flex items-center gap-2">
      <input
        type="number"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        onChange={(e) => e.target.value !== "" && onChange(Math.min(max, Math.max(min, Math.round(Number(e.target.value)))))}
        className="h-9 w-20 rounded-input border border-line bg-surface px-2.5 text-[14px] text-ink tabular-nums outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]"
      />
      {suffix && <span className="text-[14px] text-ink-2">{suffix}</span>}
    </span>
  );
}

function PolicySkeleton({ label }: { label: string }) {
  return (
    <div aria-busy="true" aria-label={label}>
      <span className="sl-shimmer block h-8 w-80 rounded" />
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="sl-shimmer block h-36 rounded-card" />
        ))}
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span key={i} className="sl-shimmer block h-48 rounded-card" />
        ))}
      </div>
    </div>
  );
}
