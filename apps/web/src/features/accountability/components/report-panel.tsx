"use client";

import { AlertCircle, CalendarDays, Check, ChevronDown, Info, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { DiscardDialog, FieldError, Label, inputClass } from "@/features/tasks/components/create-task-panel";
import { formatDateTime, isoDay, useTasks } from "@/features/tasks/queries";
import { Link } from "@/i18n/navigation";
import { byCategory, usePolicy, useReportBreach, useRulebook, type BreachDetail, type Rule } from "../queries";
import { Money, SeverityBadge } from "./bits";

export type Prefill = { personId?: string; taskId?: string; ruleId?: string; facts?: string };
type Errors = Partial<Record<"person" | "rule" | "facts" | "date", string>>;
const FACTS_MAX = 4000;
const NO_TASK = "none";

/** Panneau « Constater un manquement » (maquette 18) : un constat ouvre un dossier, jamais une décision. */
export function ReportPanel({ prefill, onClose, onCreated }: { prefill: Prefill; onClose: () => void; onCreated: (b: BreachDetail) => void }) {
  const t = useTranslations("report");
  const tc = useTranslations("common");
  const { orgId, slug } = useWorkspace();
  const people = usePeople(orgId);
  const tasks = useTasks(orgId);
  const book = useRulebook(orgId);
  const policy = usePolicy(orgId);
  const report = useReportBreach(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(typeof document !== "undefined" ? document.activeElement : null);
  const [openedAt] = useState(() => Date.now());
  const today = isoDay(new Date(openedAt));

  const [person, setPerson] = useState<string | null>(prefill.personId ?? null);
  const [task, setTask] = useState<string>(prefill.taskId ?? NO_TASK);
  const [rule, setRule] = useState<string | null>(prefill.ruleId ?? null);
  const [date, setDate] = useState(today);
  const [facts, setFacts] = useState(prefill.facts ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const dirty = !!(facts.trim() && facts !== prefill.facts) || (!!person && person !== prefill.personId) || (!!rule && rule !== prefill.ruleId);
  const rules = book.data?.current?.rules ?? [];

  useGSAP(
    () => {
      if (prefersReducedMotion()) gsap.from(".p-panel, .p-scrim", { autoAlpha: 0, duration: 0.12 });
      else
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .from(".p-scrim", { autoAlpha: 0, duration: 0.3 }, 0)
          .from(".p-panel", { xPercent: 100, autoAlpha: 0, duration: 0.45, ease: "power3.out" }, 0)
          .from(".p-close", { scale: 0.85, duration: 0.2, ease: "back.out(1.2)" }, 0.1)
          .from(".p-title", { autoAlpha: 0, x: 8, duration: 0.25 }, 0.12)
          .from(".p-sub", { autoAlpha: 0, y: 6, duration: 0.25 }, 0.15)
          .from(".p-field", { autoAlpha: 0, y: 8, duration: 0.25, stagger: 0.045, clearProps: "transform" }, 0.12)
          .from(".p-foot", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.22);
    },
    { scope: root },
  );

  // L'encadré du délai change avec la personne : on le signale d'un léger éclat (spec 18).
  const info = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    if (person && info.current && !prefersReducedMotion()) gsap.fromTo(info.current, { backgroundColor: "#DBEAFE" }, { backgroundColor: "#EFF6FF", duration: 0.5, ease: "power2.out" });
  }, { dependencies: [person] });

  const close = () => {
    const reduce = prefersReducedMotion();
    gsap
      .timeline({
        onComplete: () => {
          onClose();
          (opener.current as HTMLElement | null)?.focus?.();
        },
      })
      .to(".p-body, .p-foot", { autoAlpha: 0, duration: reduce ? 0 : 0.15, ease: "power2.in" }, 0)
      .to(".p-panel", { xPercent: reduce ? 0 : 100, autoAlpha: reduce ? 0 : 1, duration: reduce ? 0.1 : 0.35, ease: "power2.in" }, 0)
      .to(".p-scrim", { autoAlpha: 0, duration: reduce ? 0.1 : 0.25, ease: "power2.in" }, 0);
  };
  const requestClose = () => (dirty && !done ? setConfirming(true) : close());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming && !(e.target as HTMLElement).closest("[aria-expanded=true]")) requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function submit() {
    const found: Errors = {};
    if (!person) found.person = t("errPerson");
    if (!rule) found.rule = t("errRule");
    if (!facts.trim()) found.facts = t("errFacts");
    if (!date || date > today) found.date = t("errDate");
    setErrors(found);
    setApiError(null);
    if (Object.keys(found).length) {
      root.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    try {
      const breach = await report.mutateAsync({
        person_id: person!,
        rule_id: rule!,
        task_id: task === NO_TASK ? null : task,
        facts: facts.trim(),
        // Aujourd'hui : l'heure exacte du constat ; sinon midi local du jour des faits.
        occurred_at: date === today ? null : new Date(`${date}T12:00:00`).toISOString(),
      });
      setDone(true);
      toast(t("created"));
      onCreated(breach);
      gsap.delayedCall(prefersReducedMotion() ? 0 : 0.35, close);
    } catch (error) {
      setApiError(errorMessage(error));
      requestAnimationFrame(() => !prefersReducedMotion() && gsap.from(".p-api-error", { autoAlpha: 0, y: -8, duration: 0.25 }));
    }
  }

  const s = policy.data?.current.settings;
  const name = person ? people.name(person) : t("thePerson");
  const until = s && !s.justification_working_hours ? formatDateTime(new Date(openedAt + s.justification_hours * 3_600_000).toISOString()) : null;
  const personTasks = (tasks.data ?? []).filter((x) => x.assignee_id === person);

  return (
    <div ref={root} className="fixed inset-0 z-50">
      <div className="p-scrim absolute inset-0 bg-[rgb(11_18_32/0.32)]" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!report.isPending && !done) void submit();
        }}
        className="p-panel absolute inset-y-0 right-0 flex w-full max-w-[520px] flex-col border-l border-line bg-surface shadow-[-12px_0_40px_rgba(11,18,32,0.12)] sm:rounded-l-[18px]"
      >
        <header className="flex items-start gap-3 px-6 pt-6 pb-4">
          <div className="flex-1">
            <h2 id="report-title" className="p-title text-[26px] font-bold tracking-[-0.01em] text-ink">
              {t("title")}
            </h2>
            <p className="p-sub mt-1 text-[14.5px] text-ink-2">{t("subtitle")}</p>
          </div>
          <button type="button" onClick={requestClose} className="p-close rounded-button p-2 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink" aria-label={tc("close")}>
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="p-body flex-1 space-y-5 overflow-y-auto px-6 pb-6">
          {apiError && (
            <div role="alert" className="p-api-error flex items-start gap-2 rounded-input border border-(--c-fde68a) bg-(--c-fffbeb) p-3 text-[13.5px] text-warning-text">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {apiError}
            </div>
          )}

          <div className="p-field relative focus-within:z-10">
            <Label required>{t("person")}</Label>
            <SelectMenu
              label={t("person")}
              value={person}
              placeholder={t("personPlaceholder")}
              options={people.members.map((m) => ({ value: m.user_id, label: m.full_name, icon: <Avatar name={m.full_name} size={24} /> }))}
              onChange={(v) => {
                setPerson(v);
                if (v !== person) setTask(NO_TASK);
                setErrors((er) => ({ ...er, person: undefined }));
              }}
              buttonClassName={errors.person ? "border-danger!" : ""}
            />
            <FieldError message={errors.person} />
          </div>

          <div className="p-field relative focus-within:z-10">
            <Label>
              {t("task")} <span className="font-normal text-ink-2">{t("optional")}</span>
            </Label>
            <SelectMenu
              label={t("task")}
              value={task}
              disabled={!person}
              options={[{ value: NO_TASK, label: t("noTask") }, ...personTasks.map((x) => ({ value: x.id, label: x.title }))]}
              onChange={setTask}
            />
          </div>

          <div className="p-field relative focus-within:z-10">
            <Label required>{t("rule")}</Label>
            {book.data && !book.data.current ? (
              <p className="rounded-input border border-dashed border-line p-3 text-[14px] text-ink-2">
                {t.rich("noRulebook", { link: (chunks) => <Link href={`/${slug}/rulebook`} className="font-medium text-brand hover:underline">{chunks}</Link> })}
              </p>
            ) : (
              <RulePicker rules={rules} value={rule} invalid={!!errors.rule} onChange={(v) => (setRule(v), setErrors((er) => ({ ...er, rule: undefined })))} />
            )}
            <FieldError message={errors.rule} />
          </div>

          <div className="p-field relative focus-within:z-10">
            <Label htmlFor="report-date" required>
              {t("date")}
            </Label>
            <div className="group relative">
              <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2 transition-colors duration-150 group-focus-within:text-brand" aria-hidden />
              <input
                id="report-date"
                type="date"
                value={date}
                max={today}
                onChange={(e) => (setDate(e.target.value), setErrors((er) => ({ ...er, date: undefined })))}
                aria-invalid={errors.date ? true : undefined}
                className={`${inputClass(!!errors.date)} pl-9`}
              />
            </div>
            <FieldError message={errors.date} />
          </div>

          <div className="p-field relative focus-within:z-10">
            <Label htmlFor="report-facts" required>
              {t("facts")}
            </Label>
            <textarea
              id="report-facts"
              value={facts}
              maxLength={FACTS_MAX}
              rows={4}
              onChange={(e) => (setFacts(e.target.value), setErrors((er) => ({ ...er, facts: undefined })))}
              aria-invalid={errors.facts ? true : undefined}
              placeholder={t("factsPlaceholder")}
              className={`w-full resize-none rounded-input border bg-surface px-3 py-2.5 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] ${errors.facts ? "border-danger" : "border-line"}`}
            />
            <div className="flex justify-between gap-3">
              <FieldError message={errors.facts} />
              <p className="mt-1 ml-auto text-right text-[12.5px] text-ink-3 tabular-nums">
                {facts.length} / {FACTS_MAX}
              </p>
            </div>
          </div>

          {s && (
            <p ref={info} className="p-field flex items-start gap-2.5 rounded-input bg-(--c-eff6ff) p-3.5 text-[14px] text-(--c-1e3a8a)">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {t.rich(s.justification_working_hours ? "deadlineWorking" : until ? "deadlineUntil" : "deadline", {
                  name,
                  hours: s.justification_hours,
                  until: until ?? "",
                  b: (chunks) => <strong className="font-semibold">{chunks}</strong>,
                })}{" "}
                {t("noDecision")}
              </span>
            </p>
          )}
        </div>

        <footer className="p-foot flex items-center justify-between gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={requestClose}>
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={report.isPending} disabled={!!book.data && !book.data.current} className="min-w-[160px] active:scale-[0.97]">
            {done ? (
              <>
                <Check className="size-4" aria-hidden />
                {t("done")}
              </>
            ) : (
              !report.isPending && t("submit")
            )}
          </Button>
        </footer>
      </form>

      {confirming && <DiscardDialog title={t("discard")} onKeep={() => setConfirming(false)} onDiscard={() => (setConfirming(false), close())} />}
    </div>
  );
}

/** Règles groupées par catégorie, repliables ; la catégorie de la règle choisie reste ouverte. */
function RulePicker({ rules, value, invalid, onChange }: { rules: Rule[]; value: string | null; invalid: boolean; onChange: (id: string) => void }) {
  const t = useTranslations("report");
  const groups = byCategory(rules);
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string | null>(() => rules.find((r) => r.id === value)?.category ?? groups[0]?.[0] ?? null);

  useGSAP(
    () => {
      if (!open || prefersReducedMotion()) return;
      gsap.from(`[data-group="${CSS.escape(open)}"] .rp-body`, { height: 0, autoAlpha: 0, duration: 0.28, ease: "power2.out" });
      gsap.from(`[data-group="${CSS.escape(open)}"] .rp-rule`, { autoAlpha: 0, y: 4, duration: 0.2, stagger: 0.03, delay: 0.05 });
    },
    { scope: root, dependencies: [open] },
  );

  return (
    <div ref={root} role="radiogroup" aria-label={t("rule")} aria-invalid={invalid || undefined} tabIndex={invalid ? -1 : undefined} className={`divide-y divide-line overflow-hidden rounded-input border ${invalid ? "border-danger" : "border-line"}`}>
      {groups.map(([category, list]) => {
        const expanded = open === category;
        return (
          <div key={category} data-group={category}>
            <button type="button" onClick={() => setOpen(expanded ? null : category)} aria-expanded={expanded} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-[14px] hover:bg-surface-2">
              <ChevronDown className={`size-4 text-ink-2 transition-[translate,scale,rotate] duration-200 ${expanded ? "rotate-180" : ""}`} aria-hidden />
              <span className="font-semibold text-ink">{category}</span>
              <span className="text-ink-2">{t("ruleCount", { count: list.length })}</span>
            </button>
            {expanded && (
              <div className="rp-body space-y-1 overflow-hidden px-2 pb-2">
                {list.map((r) => {
                  const checked = r.id === value;
                  return (
                    <label key={r.id} className={`rp-rule flex cursor-pointer items-start gap-2.5 rounded-input px-2.5 py-2 text-[14px] transition-colors duration-150 ${checked ? "bg-(--c-eff6ff)" : "hover:bg-surface-2"}`}>
                      <input type="radio" name="rule" checked={checked} onChange={() => onChange(r.id)} className="mt-1 size-4 accent-brand" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-ink">{r.name}</span>
                        {r.amount ? (
                          <span className="text-[13px] text-ink-2">
                            <Money amount={r.amount} />
                          </span>
                        ) : null}
                      </span>
                      <SeverityBadge severity={r.severity} />
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
