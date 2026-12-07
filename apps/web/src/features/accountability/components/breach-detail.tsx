"use client";

import { BookOpen, Calendar, Check, ChevronRight, FileText, Folder, Info, Layers, MessageSquare, Paperclip, Send, ShieldCheck, Undo2, User, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { formatBytes, openFile, uploadFile } from "@/features/proofs/queries";
import { usePeople } from "@/features/tasks/components/bits";
import { formatDateTime, formatDay, useTasks } from "@/features/tasks/queries";
import { Link } from "@/i18n/navigation";
import { useBreach, useDecide, useJustify, useWithdraw, type BreachDetail as Breach, type Outcome } from "../queries";
import { BreachStatusBadge, JustificationDue, Money, OutcomeLabel, SeverityBadge } from "./bits";

const REASON_MAX = 2000;
const TEXT_MAX = 4000;

/** Écran 17 : un dossier, ses faits, la règle appliquée, la justification, la chronologie et la décision. */
export function BreachDetail({ breachId }: { breachId: string }) {
  const ta = useTranslations("breach");
  const tc = useTranslations("common");
  const { orgId, slug } = useWorkspace();
  const query = useBreach(orgId, breachId);
  const people = usePeople(orgId);
  const tasks = useTasks(orgId);
  const root = useRef<HTMLDivElement>(null);
  const b = query.data;

  useGSAP(
    () => {
      if (!b) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline({ defaults: { ease: "power3.out" } })
        .from(".b-crumb", { autoAlpha: 0, y: -6, duration: 0.3 }, 0)
        .from(".b-icon", { autoAlpha: 0, scale: 0.9, duration: 0.35, ease: "back.out(1.3)" }, 0.08)
        .from(".b-title", { autoAlpha: 0, y: 12, duration: 0.4 }, 0.1)
        .from(".b-head .badge", { autoAlpha: 0, scale: 0.88, duration: 0.3, ease: "back.out(1.3)" }, 0.25)
        .from(".b-meta > *", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.05, ease: "power2.out" }, 0.22)
        .from(".b-card", { autoAlpha: 0, y: 14, duration: 0.4, stagger: 0.08, clearProps: "transform" }, 0.3)
        .from(".b-side", { autoAlpha: 0, x: 16, duration: 0.45, stagger: 0.08, clearProps: "transform" }, 0.35);
    },
    { scope: root, dependencies: [!!b] },
  );

  if (query.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(query.error)}</p>
        <div className="mt-4 flex justify-center gap-2">
          <Button variant="secondary" onClick={() => query.refetch()}>
            {tc("retry")}
          </Button>
          <Link href={`/${slug}/accountability`} className="inline-flex h-10 items-center rounded-button px-4 text-[14.5px] text-brand hover:bg-surface-2">
            {ta("backToList")}
          </Link>
        </div>
      </div>
    );
  if (!b) return <DetailSkeleton />;

  const task = b.task_id ? (tasks.data ?? []).find((x) => x.id === b.task_id) : undefined;
  return (
    <div ref={root}>
      <nav aria-label={ta("breadcrumb")} className="b-crumb mb-3 flex items-center gap-1.5 text-[14px] text-ink-2">
        <Link href={`/${slug}/accountability`} className="hover:text-brand">
          {ta("crumb")}
        </Link>
        <ChevronRight className="size-4" aria-hidden />
        <span className="font-medium text-ink">{ta("case")}</span>
      </nav>

      <header className="b-head mb-5 flex flex-wrap items-start gap-4">
        <span className="b-icon grid size-14 shrink-0 place-items-center rounded-card bg-(--c-eff6ff) text-brand">
          <Folder className="size-7" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="b-title flex flex-wrap items-center gap-3 text-[28px] leading-tight font-bold tracking-[-0.02em] text-ink">
            {b.rule.name}
            <BreachStatusBadge status={b.status} className="h-7 px-3 text-[13.5px]" />
          </h1>
          <div className="b-meta mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] text-ink-2">
            <span className="flex items-center gap-1.5">
              <User className="size-4" aria-hidden />
              {ta.rich("person", { name: people.name(b.person_id), b: (c) => <strong className="font-semibold text-ink">{c}</strong> })}
            </span>
            <span className="flex items-center gap-1.5">
              <User className="size-4" aria-hidden />
              {ta.rich("reportedBy", { name: people.name(b.reported_by), b: (c) => <strong className="font-semibold text-ink">{c}</strong> })}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="size-4" aria-hidden />
              {ta("occurred", { date: formatDay(b.occurred_at.slice(0, 10)) })}
            </span>
          </div>
        </div>
      </header>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0 space-y-5">
          <Card icon={FileText} title={ta("facts")}>
            <p className="text-[14.5px] whitespace-pre-line text-ink">{b.facts}</p>
            {task && (
              <div className="mt-4 grid gap-3 rounded-input border border-line bg-bg p-3 sm:grid-cols-2">
                <Fact label={ta("linkedTask")}>
                  <Link href={`/${slug}/tasks/${task.id}`} className="font-semibold text-ink hover:text-brand">
                    {task.title}
                  </Link>
                </Fact>
                <Fact label={ta("due")}>{formatDay(task.due_date)}</Fact>
              </div>
            )}
          </Card>

          <Card icon={Layers} title={ta("rule")}>
            <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
              <div className="flex gap-2">
                <span className="rounded-input bg-(--c-eff6ff) px-3 py-2 text-center">
                  <span className="block text-[12.5px] text-ink-2">{ta("category")}</span>
                  <span className="block text-[14.5px] font-semibold text-ink">{b.rule.category}</span>
                </span>
                <span className="grid place-items-center rounded-input bg-bg px-3 py-2 text-center">
                  <span className="block text-[12.5px] text-ink-2">{ta("severity")}</span>
                  <SeverityBadge severity={b.rule.severity} className="mt-0.5" />
                </span>
              </div>
              {b.rule.description && (
                <div className="sm:border-l sm:border-line sm:pl-4">
                  <p className="text-[12.5px] text-ink-2">{ta("description")}</p>
                  <p className="text-[14px] text-ink">{b.rule.description}</p>
                </div>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-input border border-line px-3 py-2.5 text-[14px] text-ink-2">
              {b.rule.amount ? (
                <span className="flex items-center gap-2">
                  {ta("plannedConsequence")}
                  <span className="rounded-md bg-(--c-eff6ff) px-2 py-0.5 font-semibold text-(--c-1d4ed8)">
                    <Money amount={b.rule.amount} />
                  </span>
                </span>
              ) : null}
              <span className="flex items-center gap-2">
                <BookOpen className="size-4" aria-hidden />
                {ta("rulebookVersion", { n: b.rule.version_number })}
              </span>
            </div>
            <p className="mt-3 flex items-start gap-2 rounded-input bg-(--c-fffbeb) px-3 py-2 text-[13.5px] text-warning-text">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              {ta("noRetroactivity")}
            </p>
          </Card>

          <Justifications breach={b} />
          <Timeline breach={b} />
        </div>

        <div className="space-y-5">
          {b.can_decide ? <DecisionCard breach={b} /> : <OutcomeCard breach={b} />}
          {b.can_withdraw && <Withdraw breach={b} />}
        </div>
      </div>
    </div>
  );
}

function Card({ icon: Icon, title, children, className = "" }: { icon: typeof FileText; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`b-card rounded-card border border-line bg-surface p-5 ${className}`}>
      <h2 className="mb-3 flex items-center gap-2.5 text-[19px] font-semibold text-ink">
        <Icon className="size-5 text-ink-2" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[12.5px] text-ink-2">{label}</p>
      <div className="text-[14.5px] text-ink">{children}</div>
    </div>
  );
}

function Justifications({ breach: b }: { breach: Breach }) {
  const ta = useTranslations("breach");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  return (
    <Card icon={MessageSquare} title={ta(b.justifications.length ? "justificationOf" : "justification", { name: people.name(b.person_id) })}>
      {b.justifications.map((j) => (
        <div key={j.id} className="mb-3 last:mb-0">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="min-w-0 flex-1 text-[14.5px] whitespace-pre-line text-ink">{j.text}</p>
            <p className="text-[12.5px] text-ink-2">{ta("receivedAt", { date: formatDateTime(j.created_at) })}</p>
          </div>
          {j.files.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => void openFile(orgId, f.id)}
              className="mt-2 flex w-full items-center gap-3 rounded-input border border-line px-3 py-2 text-left transition-colors hover:border-(--c-bfdbfe) hover:bg-(--c-f8fbff)"
            >
              <Paperclip className="size-4 text-ink-2" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-ink">{f.filename}</span>
                <span className="text-[12.5px] text-ink-2">{formatBytes(f.size)}</span>
              </span>
            </button>
          ))}
        </div>
      ))}
      {b.can_justify ? (
        <JustifyForm breach={b} />
      ) : (
        !b.justifications.length && <p className="text-[14px] text-ink-2">{ta(b.status === "awaiting_justification" ? "awaitingJustification" : "noJustification")}</p>
      )}
    </Card>
  );
}

function JustifyForm({ breach: b }: { breach: Breach }) {
  const ta = useTranslations("breach");
  const { orgId } = useWorkspace();
  const justify = useJustify(orgId, b.id);
  const toast = useToast();
  const box = useRef<HTMLFormElement>(null);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<{ id: string; name: string; size: number }[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const add = async (file: File) => {
    setError(null);
    setProgress(0);
    try {
      const f = await uploadFile(orgId, file, setProgress);
      setFiles((list) => [...list, { id: f.id, name: file.name, size: file.size }]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setProgress(null);
    }
  };

  const send = () =>
    justify.mutate(
      { text: text.trim(), file_ids: files.map((f) => f.id) },
      {
        onSuccess: () => toast(ta("justified")),
        onError: (e) => {
          setError(errorMessage(e));
          if (!prefersReducedMotion()) gsap.fromTo(box.current, { x: -4 }, { x: 0, duration: 0.3, ease: "elastic.out(1, 0.4)" });
        },
      },
    );

  return (
    <form ref={box} className="space-y-3" onSubmit={(e) => (e.preventDefault(), text.trim() && send())}>
      <p className="flex items-center gap-2 text-[14px] text-ink-2">
        {ta("justifyIntro")} <JustificationDue due={b.justification_due_at} status={b.status} />
      </p>
      <label htmlFor="justify-text" className="sr-only">
        {ta("justifyLabel")}
      </label>
      <textarea
        id="justify-text"
        value={text}
        rows={4}
        maxLength={TEXT_MAX}
        onChange={(e) => setText(e.target.value)}
        placeholder={ta("justifyPlaceholder")}
        className="w-full resize-none rounded-input border border-line bg-surface px-3 py-2.5 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]"
      />
      {files.map((f) => (
        <p key={f.id} className="flex items-center gap-2 rounded-input bg-bg px-3 py-2 text-[13.5px] text-ink">
          <Paperclip className="size-4 text-ink-2" aria-hidden />
          <span className="flex-1 truncate">{f.name}</span>
          <span className="text-ink-2">{formatBytes(f.size)}</span>
          <button type="button" onClick={() => setFiles((l) => l.filter((x) => x.id !== f.id))} className="rounded p-0.5 text-ink-2 hover:text-ink" aria-label={ta("removeFile", { name: f.name })}>
            <X className="size-4" aria-hidden />
          </button>
        </p>
      ))}
      {progress !== null && (
        <span className="block h-1.5 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
          <span className="block h-full rounded-full bg-brand transition-[width] duration-200" style={{ width: `${progress * 100}%` }} />
        </span>
      )}
      {error && (
        <p role="alert" className="text-[13.5px] text-warning-text">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-button border border-line px-3.5 text-[14px] text-ink transition-colors hover:bg-surface-2">
          <Paperclip className="size-4" aria-hidden />
          {ta("attach")}
          <input type="file" className="sr-only" disabled={progress !== null || files.length >= 10} onChange={(e) => (e.target.files?.[0] && void add(e.target.files[0]), (e.target.value = ""))} />
        </label>
        <Button type="submit" loading={justify.isPending} disabled={!text.trim() || progress !== null} className="active:scale-[0.97]">
          <Send className="size-4" aria-hidden />
          {ta("sendJustification")}
        </Button>
      </div>
    </form>
  );
}

type Step = { key: string; label: string; at: string | null; text: string; done: boolean; outcome?: Outcome };

function Timeline({ breach: b }: { breach: Breach }) {
  const ta = useTranslations("breach");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const root = useRef<HTMLDivElement>(null);
  const final = b.status === "decided" || b.status === "dismissed";
  const steps: Step[] = [
    { key: "report", label: ta("steps.report"), at: b.created_at, text: ta("steps.reportText", { name: people.name(b.reported_by) }), done: true },
    ...b.justifications.map((j) => ({
      key: j.id,
      label: ta("steps.justification"),
      at: j.created_at,
      text: ta("steps.justificationText", { name: people.name(j.author_id), count: j.files.length }),
      done: true,
    })),
    ...b.decisions.map((d, i) => ({
      key: d.id,
      label: ta("steps.decision", { n: i + 1 }),
      at: d.created_at,
      text: ta("steps.decisionText", { name: people.name(d.decider_id), reason: d.reason }),
      done: true,
      outcome: d.outcome,
    })),
    final
      ? { key: "closed", label: ta("steps.closed"), at: b.closed_at, text: b.withdrawn_reason ? ta("steps.withdrawn", { reason: b.withdrawn_reason }) : ta(`steps.${b.status}`), done: true }
      : { key: "pending", label: ta("steps.pending"), at: null, text: ta(b.status === "awaiting_justification" ? "steps.pendingJustification" : "steps.pendingDecision"), done: false },
  ];

  // La ligne verticale se dessine, puis les points arrivent un à un (spec 17, chronologie).
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ delay: 0.55 })
        .from(".t-line", { scaleY: 0, duration: 0.5, ease: "power2.inOut" })
        .from(".t-dot", { scale: 0, duration: 0.25, stagger: 0.08, ease: "back.out(1.6)" }, 0.1)
        .from(".t-text", { autoAlpha: 0, x: -6, duration: 0.25, stagger: 0.08, ease: "power2.out" }, 0.15);
    },
    { scope: root, dependencies: [steps.length] },
  );

  return (
    <Card icon={Layers} title={ta("timeline")}>
      <div ref={root} className="relative">
        <span className="t-line absolute top-2 bottom-2 left-[9px] w-0.5 origin-top bg-(--c-bfdbfe)" aria-hidden />
        <ol className="space-y-4">
          {steps.map((s) => (
            <li key={s.key} className="relative grid gap-x-4 gap-y-0.5 pl-8 sm:grid-cols-[140px_150px_minmax(0,1fr)]">
              <span className={`t-dot absolute top-0.5 left-0 grid size-5 place-items-center rounded-full ${s.done ? "bg-brand text-white" : "border-2 border-(--c-cbd5e1) bg-surface"}`} aria-hidden>
                {s.done && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className="t-text text-[14px] font-semibold text-ink">{s.label}</span>
              <span className="t-text text-[13px] text-ink-2">{s.at ? formatDateTime(s.at) : <span className="rounded-md bg-surface-2 px-2 py-0.5 text-[12px]">{ta("waiting")}</span>}</span>
              <span className="t-text text-[13.5px] text-ink">
                {s.outcome && (
                  <span className={`mr-2 inline-block rounded-md px-2 py-0.5 text-[12.5px] font-medium ${s.outcome === "none" ? "bg-surface-2 text-ink-2" : "bg-(--c-fffbeb) text-warning-text"}`}>
                    <OutcomeLabel outcome={s.outcome} />
                  </span>
                )}
                {s.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Card>
  );
}

function DecisionCard({ breach: b }: { breach: Breach }) {
  const ta = useTranslations("breach");
  const tl = useTranslations("labels");
  const { orgId } = useWorkspace();
  const decide = useDecide(orgId, b.id);
  const toast = useToast();
  const root = useRef<HTMLElement>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const limited = b.warning_first && !b.active_warning;

  const pick = (o: Outcome) => {
    setOutcome(o);
    setError(null);
    if (!prefersReducedMotion()) gsap.fromTo(`[data-outcome="${o}"] .o-dot`, { scale: 0.6 }, { scale: 1, duration: 0.3, ease: "back.out(2)" });
  };

  const submit = () => {
    if (!outcome) return setError(ta("errOutcome"));
    if (!reason.trim()) return setError(ta("errReason"));
    decide.mutate(
      { outcome, reason: reason.trim() },
      {
        onSuccess: (next) => {
          toast(ta(next.status === "decided" ? "decidedToast" : next.status === "dismissed" ? "dismissedToast" : "voteToast"));
        },
        onError: (e) => setError(errorMessage(e)),
      },
    );
  };

  return (
    <section ref={root} className="b-side rounded-card border border-line bg-surface p-5" aria-labelledby="decision-title">
      <h2 id="decision-title" className="flex items-center gap-2.5 text-[20px] font-semibold text-ink">
        <ShieldCheck className="size-5 text-ink-2" aria-hidden />
        {ta("yourDecision")}
      </h2>
      {b.required_deciders && (
        <p className="mt-3 flex items-center gap-2 rounded-input bg-(--c-eff6ff) px-3 py-2.5 text-[14px] text-(--c-1e3a8a)">
          <Info className="size-4 shrink-0" aria-hidden />
          {ta("deciders", { done: b.decisions_count, total: b.required_deciders })}
        </p>
      )}
      {b.warning_first && (
        <p className={`mt-3 flex items-start gap-2 rounded-input px-3 py-2.5 text-[14px] ${b.active_warning ? "bg-(--c-fffbeb) text-warning-text" : "bg-(--c-f0fdf4) text-success-text"}`}>
          <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
          {ta(b.active_warning ? "activeWarning" : "noActiveWarning")}
        </p>
      )}

      <fieldset className="mt-4">
        <legend className="mb-2 text-[14.5px] font-semibold text-ink">
          {ta("decisionToTake")} <span className="text-danger-text">*</span>
        </legend>
        <div className="space-y-2">
          {b.allowed_outcomes.map((o) => {
            const active = outcome === o;
            const tone = o === "none" ? "border-(--c-cbd5e1) bg-bg" : "border-(--c-f59e0b) bg-(--c-fffbeb)";
            return (
              <label
                key={o}
                data-outcome={o}
                className={`flex cursor-pointer items-start gap-3 rounded-input border-2 px-3.5 py-3 transition-[border-color,background-color] duration-200 ${active ? tone : "border-line hover:border-(--c-cbd5e1)"}`}
              >
                <input type="radio" name="outcome" className="sr-only" checked={active} onChange={() => pick(o)} />
                <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${active ? (o === "none" ? "border-ink-2" : "border-(--c-d97706)") : "border-(--c-cbd5e1)"}`} aria-hidden>
                  {active && <span className={`o-dot size-2.5 rounded-full ${o === "none" ? "bg-ink-2" : "bg-(--c-d97706)"}`} />}
                </span>
                <span>
                  <span className={`block text-[15px] font-semibold ${active && o !== "none" ? "text-warning-text" : "text-ink"}`}>
                    {tl(`breachOutcome.${o}`)}
                    {o === "fine" && b.rule.amount ? (
                      <span className="ml-1.5 font-normal">
                        · <Money amount={b.rule.amount} />
                      </span>
                    ) : null}
                  </span>
                  <span className="block text-[13.5px] text-ink-2">{ta(`outcomeHint.${o}`)}</span>
                </span>
              </label>
            );
          })}
        </div>
        {limited && (
          <p className="mt-2 flex items-start gap-2 text-[13px] text-ink-2">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {ta("warningFirstHint")}
          </p>
        )}
      </fieldset>

      <label htmlFor="decision-reason" className="mt-4 block text-[14.5px] font-semibold text-ink">
        {ta("reason")} <span className="text-danger-text">*</span>
      </label>
      <textarea
        id="decision-reason"
        value={reason}
        rows={4}
        maxLength={REASON_MAX}
        onChange={(e) => (setReason(e.target.value), setError(null))}
        placeholder={ta("reasonPlaceholder")}
        className="mt-1.5 w-full resize-none rounded-input border border-line bg-surface px-3 py-2.5 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]"
      />
      <p className="text-right text-[12.5px] text-ink-3 tabular-nums">
        {reason.length} / {REASON_MAX}
      </p>
      {error && (
        <p role="alert" className="mt-1 text-[13.5px] text-warning-text">
          {error}
        </p>
      )}
      <Button className="mt-3 h-11 w-full text-[15px] active:scale-[0.98]" loading={decide.isPending} onClick={submit}>
        <Check className="size-4" aria-hidden />
        {ta("submitDecision")}
      </Button>
      <p className="mt-3 flex items-start gap-2 rounded-input bg-bg px-3 py-2.5 text-[13px] text-ink-2">
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
        {ta("disagreement")}
      </p>
    </section>
  );
}

/** Pour qui ne décide pas (ou plus) : où en est le dossier. */
function OutcomeCard({ breach: b }: { breach: Breach }) {
  const ta = useTranslations("breach");
  const final = b.status === "decided" || b.status === "dismissed";
  return (
    <section className="b-side rounded-card border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2.5 text-[19px] font-semibold text-ink">
        <ShieldCheck className="size-5 text-ink-2" aria-hidden />
        {ta("decision")}
      </h2>
      {final ? (
        <div className="mt-3">
          <span className={`inline-flex h-8 items-center rounded-full px-3 text-[14px] font-semibold ${b.outcome && b.outcome !== "none" ? "bg-(--c-fffbeb) text-warning-text" : "bg-surface-2 text-ink-2"}`}>
            <OutcomeLabel outcome={b.outcome ?? "none"} />
            {b.amount ? (
              <span className="ml-1.5 font-normal">
                · <Money amount={b.amount} />
              </span>
            ) : null}
          </span>
          {b.closed_at && <p className="mt-2 text-[13.5px] text-ink-2">{ta("closedAt", { date: formatDateTime(b.closed_at) })}</p>}
        </div>
      ) : (
        <p className="mt-3 text-[14px] text-ink-2">
          {ta(b.status === "awaiting_justification" ? "steps.pendingJustification" : "steps.pendingDecision")}
          {b.required_deciders ? ` ${ta("deciders", { done: b.decisions_count, total: b.required_deciders })}` : ""}
        </p>
      )}
    </section>
  );
}

function Withdraw({ breach: b }: { breach: Breach }) {
  const ta = useTranslations("breach");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const withdraw = useWithdraw(orgId, b.id);
  const toast = useToast();
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");

  useGSAP(() => {
    if (open && !prefersReducedMotion()) gsap.from(".w-form", { height: 0, autoAlpha: 0, duration: 0.28 });
  }, { scope: box, dependencies: [open] });

  return (
    <div ref={box} className="b-side rounded-card border border-line bg-surface p-4">
      {!open ? (
        <Button variant="ghost" className="w-full" onClick={() => setOpen(true)}>
          <Undo2 className="size-4" aria-hidden />
          {ta("withdraw")}
        </Button>
      ) : (
        <form className="w-form overflow-hidden" onSubmit={(e) => (e.preventDefault(), reason.trim() && withdraw.mutate(reason.trim(), { onSuccess: () => toast(ta("withdrawn")), onError: (err) => toast(errorMessage(err), "error") }))}>
          <label htmlFor="withdraw-reason" className="block text-[14px] font-semibold text-ink">
            {ta("withdrawReason")} <span className="text-danger-text">*</span>
          </label>
          <p className="text-[13px] text-ink-2">{ta("withdrawHint")}</p>
          <textarea
            id="withdraw-reason"
            value={reason}
            rows={2}
            maxLength={REASON_MAX}
            autoFocus
            onChange={(e) => setReason(e.target.value)}
            className="mt-1.5 w-full resize-none rounded-input border border-line bg-surface px-3 py-2 text-[14px] text-ink outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              {tc("cancel")}
            </Button>
            <Button type="submit" variant="secondary" loading={withdraw.isPending} disabled={!reason.trim()}>
              {ta("confirmWithdraw")}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function DetailSkeleton() {
  const ta = useTranslations("breach");
  return (
    <div aria-busy="true" aria-label={ta("loading")}>
      <span className="sl-shimmer block h-4 w-48 rounded" />
      <div className="mt-4 flex gap-4">
        <span className="sl-shimmer size-14 rounded-card" />
        <span className="flex-1 space-y-2">
          <span className="sl-shimmer block h-8 w-[50%] rounded" />
          <span className="sl-shimmer block h-4 w-[70%] rounded" />
        </span>
      </div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="sl-shimmer block h-40 rounded-card" />
          ))}
        </div>
        <span className="sl-shimmer block h-[420px] rounded-card" />
      </div>
    </div>
  );
}
