"use client";

import { ArrowLeft, CalendarDays, CheckCircle2, ChevronRight, CircleCheck, ExternalLink, History, Info, Layers, ListChecks, MessageCircle, MessageCircleQuestion, Undo2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { TaskProofs } from "@/features/proofs/components/task-proofs";
import { useProofs, useReviewBoard, type Proofs } from "@/features/proofs/queries";
import { FieldError } from "@/features/tasks/components/create-task-panel";
import { Avatar, StatusBadge, usePeople } from "@/features/tasks/components/bits";
import { formatDateTime, formatDay, relativeDay, useReview, useTask, type Task } from "@/features/tasks/queries";
import { Link, useRouter } from "@/i18n/navigation";

type Outcome = "validated" | "changes_requested" | "question";
type People = ReturnType<typeof usePeople>;

// Textes : messages review.opt.<value>.{title,detail,field}.
const OPTIONS: { value: Outcome; icon: typeof CircleCheck; tone: string; required: boolean }[] = [
  { value: "validated", icon: CircleCheck, tone: "success", required: false },
  { value: "changes_requested", icon: Undo2, tone: "warning", required: true },
  { value: "question", icon: MessageCircleQuestion, tone: "info", required: true },
];
// Vert, ambre, bleu : jamais de rouge pour une correction (spec 14, § 8.3).
const TONES: Record<string, { on: string; icon: string; dot: string }> = {
  success: { on: "border-success bg-(--c-f0fdf4)", icon: "bg-(--c-dcfce7) text-success", dot: "border-success after:bg-success" },
  warning: { on: "border-(--c-f59e0b) bg-(--c-fffbeb)", icon: "bg-(--c-fef3c7) text-warning", dot: "border-(--c-f59e0b) after:bg-(--c-f59e0b)" },
  info: { on: "border-brand bg-(--c-eff6ff)", icon: "bg-(--c-dbeafe) text-brand", dot: "border-brand after:bg-brand" },
};

/** Écran 14 : critères, preuves version par version, message de l'assigné, décision tracée. */
export function TaskReview({ taskId }: { taskId: string }) {
  const tv = useTranslations("review");
  const td = useTranslations("detail");
  const { orgId, slug, me, membership } = useWorkspace();
  const task = useTask(orgId, taskId);
  const proofs = useProofs(orgId, taskId);
  const people = usePeople(orgId);
  const root = useRef<HTMLDivElement>(null);
  const [version, setVersion] = useState<number | null>(null);
  // La décision change le statut : le panneau reste affiché pour montrer sa confirmation.
  const [decided, setDecided] = useState(false);

  const t = task.data;
  const p = proofs.data;
  const ready = !!t && !!p;
  const submissions = useMemo(() => [...(p?.submissions ?? [])].sort((a, b) => a.version - b.version), [p]);
  const current = submissions.find((s) => s.version === version) ?? submissions.at(-1);
  const isLatest = current === submissions.at(-1);
  // Preuves telles qu'elles étaient à la soumission choisie.
  const shown = useMemo<Proofs | undefined>(() => {
    if (!p || !current || isLatest) return p;
    const asOf = current.created_at;
    return { ...p, groups: p.groups.map((g) => ({ ...g, requirements: g.requirements.map((r) => ({ ...r, submissions: r.submissions.filter((s) => s.created_at <= asOf) })) })) };
  }, [p, current, isLatest]);

  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.12 });
      gsap
        .timeline({ defaults: { clearProps: "transform" } })
        .from(".v-crumb > *", { autoAlpha: 0, y: -10, duration: 0.25, stagger: 0.03, ease: "power2.out" }, 0.1)
        .from(".v-title", { autoAlpha: 0, y: 16, duration: 0.35 }, 0.14)
        .from(".v-badge", { autoAlpha: 0, scale: 0.94, duration: 0.25, ease: "back.out(1.2)" }, 0.23)
        .from(".v-meta > *", { autoAlpha: 0, y: 12, duration: 0.3, stagger: 0.05, ease: "power2.out" }, 0.26)
        .from(".v-left > *", { autoAlpha: 0, y: 18, duration: 0.4, stagger: 0.18 }, 0.22)
        .from(".v-center", { autoAlpha: 0, y: 22, duration: 0.45 }, 0.28)
        .from(".v-right > *", { autoAlpha: 0, y: 18, duration: 0.4, stagger: 0.1 }, 0.35);
    },
    { scope: root, dependencies: [ready] },
  );

  if ((task.isError && !t) || proofs.isError) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <p className="text-[17px] font-semibold text-ink">{tv("unavailable")}</p>
        <p className="mt-1 text-[14px] text-ink-2">{errorMessage(task.error ?? proofs.error)}</p>
        <Link href={`/${slug}/reviews`} className="mt-5 inline-flex text-[14px] font-medium text-brand hover:underline">
          {tv("backToReviews")}
        </Link>
      </div>
    );
  }
  if (!t || !p) return <ReviewSkeleton />;

  const roles = membership.roles;
  const isAssignee = t.assignee_id === me.user_id;
  // Miroir de domain.can_review : l'API reste seule juge.
  const canReview = !isAssignee && (roles.includes("admin") || roles.includes("decider") || (roles.includes("manager") && (t.created_by === me.user_id || t.reviewer_id === me.user_id)));
  const assignee = people.name(t.assignee_id);

  return (
    <div ref={root} className="pb-10">
      <nav aria-label={td("breadcrumb")} className="v-crumb flex items-center gap-3 text-[14px] text-ink-2">
        <Link href={`/${slug}/reviews`} className="inline-flex h-9 items-center gap-2 rounded-button border border-line bg-surface px-3 font-medium text-ink transition-colors hover:bg-surface-2">
          <ArrowLeft className="size-4" aria-hidden />
          {tv("back")}
        </Link>
        <Link href={`/${slug}/reviews`} className="hover:text-brand">
          {tv("reviews")}
        </Link>
        <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
        <span aria-current="page" className="truncate text-ink">
          {t.title}
        </span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="v-title text-[28px] font-bold tracking-[-0.02em] text-ink">{t.title}</h1>
        <span className="v-badge">{t.status === "submitted" ? <span className="inline-flex h-7 items-center rounded-full bg-(--c-f3e8ff) px-3 text-[14px] font-medium text-(--c-7e22ce)">{tv("submittedForApproval")}</span> : <StatusBadge status={t.status} />}</span>
      </div>
      <div className="v-meta mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        {current && (
          <span className="flex items-center gap-2.5">
            <Avatar name={people.name(current.submitted_by)} size={36} />
            <span className="text-[14px] leading-tight text-ink-2">
              {tv.rich("submittedBy", { name: people.name(current.submitted_by), b: (chunks) => <strong className="font-semibold text-ink">{chunks}</strong> })}
              <span className="block">{tv("on", { date: formatDateTime(current.created_at) })}</span>
            </span>
          </span>
        )}
        <span className="flex items-center gap-2 text-[14px] text-ink-2">
          <CalendarDays className="size-4" aria-hidden />
          {tv("due")}
          <span className={`rounded-md px-2 py-0.5 font-medium ${t.is_overdue ? "bg-(--c-fef3c7) text-(--c-92400e)" : "bg-(--c-eff6ff) text-ink"}`}>
            {formatDay(t.due_date)} — {relativeDay(t.due_date)}
          </span>
        </span>
        {submissions.length > 1 && <VersionPicker versions={submissions.map((s) => s.version)} value={current!.version} onChange={setVersion} />}
        <Link href={`/${slug}/tasks/${t.id}`} className="ml-auto inline-flex items-center gap-1.5 text-[14px] font-medium text-brand hover:underline">
          <ExternalLink className="size-4" aria-hidden />
          {tv("viewTask")}
        </Link>
      </div>

      <div className="mt-5 grid items-start gap-5 min-[1200px]:grid-cols-[260px_minmax(0,1fr)_340px]">
        <div className="v-left space-y-5">
          <Criteria criteria={t.criteria} />
          <Card icon={MessageCircle} title={assignee === "—" ? tv("assigneeMessage") : tv("messageFrom", { name: assignee })}>
            <Swap k={current?.version ?? 0}>
              <p className="rounded-input bg-surface-2 px-3.5 py-3 text-[14px] whitespace-pre-line text-ink">{current?.message || tv("noMessage")}</p>
            </Swap>
          </Card>
        </div>

        <section className="v-center rounded-card border border-line bg-surface p-5">
          <h2 className="text-[18px] font-semibold text-ink">{tv("proofsTitle")}</h2>
          <p className="mt-0.5 mb-4 text-[13.5px] text-ink-2">{tv("proofsHint")}</p>
          {!isLatest && (
            <p className="v-prev mb-3 inline-flex items-center gap-2 rounded-md bg-surface-2 px-2.5 py-1 text-[13px] text-ink-2">
              <Layers className="size-3.5" aria-hidden />
              {tv("previous", { version: current!.version })}
            </p>
          )}
          <Swap k={current?.version ?? 0}>
            <TaskProofs task={t} proofs={shown} people={people} isAssignee={false} />
          </Swap>
        </section>

        <div className="v-right space-y-5">
          {canReview && (t.status === "submitted" || decided) ? (
            <Decision task={t} onDecided={() => setDecided(true)} />
          ) : (
            <Card icon={Info} title={tv("yourDecision")}>
              <p className="text-[14px] text-ink-2">
                {tv(isAssignee ? "selfReview" : t.status !== "submitted" ? "notPending" : "notAllowed")}
              </p>
            </Card>
          )}
          <PastReviews proofs={p} people={people} />
        </div>
      </div>
    </div>
  );
}

function Card({ icon: Icon, title, children }: { icon: typeof Info; title: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface p-5">
      <h2 className="mb-3 flex items-center gap-2 text-[17px] font-semibold text-ink">
        <Icon className="size-5 text-ink-2" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Changement de version : le contenu se remplace en fondu (y 6 → 0) ; la décision en cours est conservée. */
function Swap({ k, children }: { k: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useGSAP(
    () => {
      if (first.current) return void (first.current = false);
      gsap.fromTo(box.current, { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 6 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform" });
    },
    { dependencies: [k] },
  );
  return <div ref={box}>{children}</div>;
}

function VersionPicker({ versions, value, onChange }: { versions: number[]; value: number; onChange: (v: number) => void }) {
  const tv = useTranslations("review");
  const toast = useToast();
  return (
    <div role="radiogroup" aria-label={tv("versionLabel")} className="inline-flex rounded-button border border-line bg-surface p-0.5">
      {versions.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => v !== value && (onChange(v), toast(tv("versionShown", { version: v }), "info"))}
          className={`h-8 rounded-[7px] px-3 text-[13.5px] font-medium transition-colors duration-200 ${v === value ? "bg-(--c-eff6ff) text-(--c-1e3a8a)" : "text-ink-2 hover:text-ink"}`}
        >
          v{v}
        </button>
      ))}
    </div>
  );
}

function Criteria({ criteria }: { criteria: string[] }) {
  const tv = useTranslations("review");
  const root = useRef<HTMLElement>(null);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const toggle = (i: number, el: HTMLElement) => {
    setChecked((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
    if (!prefersReducedMotion()) {
      gsap.fromTo(el, { scale: 0.85 }, { scale: 1, duration: 0.22, ease: "back.out(1.6)" });
      gsap.fromTo(root.current!.querySelector(".c-count"), { scale: 1 }, { scale: 1.06, duration: 0.12, yoyo: true, repeat: 1 });
    }
  };
  return (
    <section ref={root} className="rounded-card border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2 text-[17px] font-semibold text-ink">
        <ListChecks className="size-5 text-ink-2" aria-hidden />
        {tv("criteria")}
      </h2>
      {criteria.length ? (
        <>
          <p className="mt-1 text-[13.5px] text-ink-2">{tv("criteriaHint")}</p>
          <ul className="mt-3 space-y-2">
            {criteria.map((c, i) => {
              const on = checked.has(i);
              return (
                <li key={i}>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-input border px-3 py-2.5 text-[14px] transition-colors duration-200 ${on ? "border-(--c-bfdbfe) bg-(--c-f8fbff)" : "border-line hover:bg-bg"}`}>
                    <input type="checkbox" checked={on} onChange={(e) => toggle(i, e.currentTarget)} className="mt-0.5 size-[18px] shrink-0 accent-brand" />
                    <span className="text-ink">{c}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-center">
            <span className="c-count inline-block rounded-full bg-(--c-eff6ff) px-3 py-1 text-[13.5px] font-medium text-(--c-1e3a8a)">
              {tv("checked", { done: checked.size, total: criteria.length })}
            </span>
          </p>
          <p className="mt-2 text-center text-[12px] text-ink-3">{tv("notSaved")}</p>
        </>
      ) : (
        <p className="mt-2 text-[14px] text-ink-2">{tv("noCriteria")}</p>
      )}
    </section>
  );
}

function Decision({ task, onDecided }: { task: Task; onDecided: () => void }) {
  const tv = useTranslations("review");
  const tl = useTranslations("labels");
  const tc = useTranslations("common");
  const { orgId, slug } = useWorkspace();
  const router = useRouter();
  const toast = useToast();
  const review = useReview(orgId);
  const board = useReviewBoard(orgId);
  const root = useRef<HTMLElement>(null);
  const [outcome, setOutcome] = useState<Outcome>("validated");
  const [reasons, setReasons] = useState<Record<Outcome, string>>({ validated: "", changes_requested: "", question: "" });
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<Outcome | null>(null);
  const option = OPTIONS.find((o) => o.value === outcome)!;
  const reason = reasons[outcome].trim();
  const missing = option.required && !reason ? tv(outcome === "question" ? "errQuestion" : "errFix") : undefined;
  // Tâche suivante : déterminée par la file actualisée, jamais supposée.
  const next = board.data?.to_review.find((i) => i.task_id !== task.id);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (done) {
        gsap
          .timeline()
          .from(".k-done", { autoAlpha: 0, scale: 0.97, duration: 0.3, ease: "back.out(1.2)" })
          .from(".k-done-icon", { scale: 0.5, duration: 0.35, ease: "back.out(1.4)" }, 0)
          .from(".k-done-text", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.05)
          .from(".k-done-cta > *", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.03 }, 0.15);
        return;
      }
      gsap.from(".k-opt", { autoAlpha: 0, y: 12, duration: 0.25, stagger: 0.05, delay: 0.45, ease: "power2.out" });
      gsap.from(".k-opt-icon", { scale: 0.85, duration: 0.2, stagger: 0.05, delay: 0.5, ease: "back.out(1.2)" });
    },
    { scope: root, dependencies: [done] },
  );

  const pick = (o: Outcome) => {
    if (o === outcome) return;
    setOutcome(o);
    setTried(false);
    if (prefersReducedMotion()) return;
    requestAnimationFrame(() => {
      gsap.fromTo(root.current!.querySelector(`[data-opt="${o}"] .k-opt-icon`), { scale: 0.9 }, { scale: 1, duration: 0.18, ease: "back.out(1.2)" });
      const field = root.current!.querySelector(".k-field");
      if (field) gsap.from(field, { autoAlpha: 0, height: 0, duration: 0.25, ease: "power2.out", clearProps: "height" });
    });
  };

  const send = () => {
    setTried(true);
    if (missing) return void root.current?.querySelector<HTMLTextAreaElement>(".k-field textarea")?.focus();
    onDecided(); // avant la réponse : le cache mis à jour changera le statut avant onSuccess
    review.mutate(
      { task: task.id, outcome, reason: reason || undefined },
      {
        onSuccess: () => {
          toast(tv("saved"));
          setDone(outcome);
        },
        onError: (e) => toast(errorMessage(e), "error"),
      },
    );
  };

  if (done)
    return (
      <section ref={root} className="k-done rounded-card border border-line bg-surface p-6 text-center" aria-live="polite">
        <CheckCircle2 className="k-done-icon mx-auto size-12 text-success" aria-hidden />
        <p className="k-done-text mt-3 text-[17px] font-semibold text-ink">{tv("doneTitle")}</p>
        <p className="k-done-text mt-1 text-[14px] text-ink-2">
          {tv("doneBody", { outcome: tl(`outcome.${done}`) })}
        </p>
        <div className="k-done-cta mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="secondary" onClick={() => router.push(`/${slug}/reviews`)}>
            {tv("backToQueue")}
          </Button>
          {next && <Button onClick={() => router.push(`/${slug}/reviews/${next.task_id}`)}>{tv("nextTask")}</Button>}
        </div>
      </section>
    );

  return (
    <section ref={root} className="rounded-card border border-line bg-surface p-5">
      <h2 className="text-[18px] font-semibold text-ink">{tv("yourDecision")}</h2>
      <p className="mt-0.5 text-[13.5px] text-ink-2">{tv("chooseDecision")}</p>
      <div role="radiogroup" aria-label={tv("decision")} className="mt-4 space-y-3">
        {OPTIONS.map((o) => {
          const on = o.value === outcome;
          const tone = TONES[o.tone];
          return (
            <div key={o.value} data-opt={o.value} className={`k-opt rounded-card border transition-[border-color,background-color] duration-200 ${on ? tone.on : "border-line hover:border-(--c-94a3b8)"}`}>
              <button type="button" role="radio" aria-checked={on} onClick={() => pick(o.value)} disabled={review.isPending} className="flex w-full items-start gap-3 p-3.5 text-left">
                <span
                  className={`mt-2.5 grid size-[18px] shrink-0 place-items-center rounded-full border-2 transition-colors duration-150 after:size-2 after:rounded-full after:transition-[translate,scale,rotate] after:duration-200 after:content-[''] ${on ? `${tone.dot} after:scale-100` : "border-(--c-cbd5e1) after:scale-0"}`}
                  aria-hidden
                />
                <span className={`k-opt-icon grid size-9 shrink-0 place-items-center rounded-full ${tone.icon}`}>
                  <o.icon className="size-[18px]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold text-ink">{tv(`opt.${o.value}.title`)}</span>
                  <span className="block text-[13px] text-ink-2">{tv(`opt.${o.value}.detail`)}</span>
                </span>
              </button>
              {on && (
                <div className="k-field overflow-hidden px-3.5 pb-3.5">
                  <label htmlFor={`k-${o.value}`} className="block text-[13.5px] font-semibold text-ink">
                    {tv(`opt.${o.value}.field`)}
                    {o.required && <span className="text-danger-text"> *</span>}
                  </label>
                  <textarea
                    id={`k-${o.value}`}
                    value={reasons[o.value]}
                    onChange={(e) => setReasons((r) => ({ ...r, [o.value]: e.target.value }))}
                    rows={3}
                    maxLength={500}
                    disabled={review.isPending}
                    aria-invalid={tried && !!missing}
                    className={`mt-1.5 w-full resize-y rounded-input border bg-surface px-3 py-2 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)] ${tried && missing ? "border-(--c-f59e0b)" : "border-line"}`}
                  />
                  <FieldError message={tried ? missing : undefined} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Button className="mt-4 h-12 w-full text-[16px] active:scale-[0.98]" onClick={send} loading={review.isPending}>
        {review.isPending ? tc("sending") : tv("send")}
      </Button>
      <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink-2">
        <Info className="size-3.5 shrink-0" aria-hidden />
        {tv("historyNote")}
      </p>
    </section>
  );
}

function PastReviews({ proofs, people }: { proofs: Proofs; people: People }) {
  const tv = useTranslations("review");
  const tl = useTranslations("labels");
  const td = useTranslations("detail");
  const reviews = [...proofs.reviews].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <Card icon={History} title={tv("past")}>
      {reviews.length ? (
        <ol className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="flex gap-2.5 text-[14px]">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-(--c-94a3b8)" aria-hidden />
              <span className="text-ink">
                {tv.rich("pastLine", { date: formatDay(r.created_at.slice(0, 10)), outcome: tl(`outcome.${r.outcome}`), version: r.version, name: people.name(r.reviewer_id), b: (chunks) => <strong className="font-semibold">{chunks}</strong> })}
                {r.reason && <span className="mt-0.5 block text-ink-2">{td("quoted", { text: r.reason })}</span>}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-[14px] text-ink-2">{tv("firstReview")}</p>
      )}
    </Card>
  );
}

function ReviewSkeleton() {
  const tv = useTranslations("review");
  return (
    <div aria-busy="true" aria-label={tv("loading")}>
      <span className="sl-shimmer block h-9 w-56 rounded" />
      <span className="sl-shimmer mt-4 block h-8 w-[50%] rounded" />
      <span className="sl-shimmer mt-3 block h-10 w-[40%] rounded" />
      <div className="mt-5 grid gap-5 min-[1200px]:grid-cols-[260px_minmax(0,1fr)_340px]">
        {[220, 420, 360].map((h, i) => (
          <span key={i} className="sl-shimmer block rounded-card" style={{ height: h }} />
        ))}
      </div>
    </div>
  );
}
