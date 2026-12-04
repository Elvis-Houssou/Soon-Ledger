"use client";

import { ArrowLeft, CalendarDays, CheckCircle2, ChevronRight, CircleCheck, ExternalLink, History, Info, Layers, ListChecks, MessageCircle, MessageCircleQuestion, Undo2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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

type Outcome = "validated" | "changes_requested" | "question";
type People = ReturnType<typeof usePeople>;

const OPTIONS: { value: Outcome; title: string; detail: string; icon: typeof CircleCheck; tone: string; field?: { label: string; required: boolean } }[] = [
  { value: "validated", title: "Valider la tâche", detail: "La tâche est conforme et peut être clôturée.", icon: CircleCheck, tone: "success", field: { label: "Commentaire (facultatif)", required: false } },
  { value: "changes_requested", title: "Demander une correction", detail: "La tâche est partiellement conforme et doit être ajustée.", icon: Undo2, tone: "warning", field: { label: "Que faut-il corriger ?", required: true } },
  { value: "question", title: "Poser une question", detail: "Demander un complément d'information à l'assigné.", icon: MessageCircleQuestion, tone: "info", field: { label: "Votre question", required: true } },
];
// Vert, ambre, bleu : jamais de rouge pour une correction (spec 14, § 8.3).
const TONES: Record<string, { on: string; icon: string; dot: string }> = {
  success: { on: "border-success bg-[#F0FDF4]", icon: "bg-[#DCFCE7] text-success", dot: "border-success after:bg-success" },
  warning: { on: "border-[#F59E0B] bg-[#FFFBEB]", icon: "bg-[#FEF3C7] text-warning", dot: "border-[#F59E0B] after:bg-[#F59E0B]" },
  info: { on: "border-brand bg-[#EFF6FF]", icon: "bg-[#DBEAFE] text-brand", dot: "border-brand after:bg-brand" },
};
const OUTCOME_TEXT: Record<Outcome, string> = { validated: "Validée", changes_requested: "Correction demandée", question: "Question posée" };

/** Écran 14 : critères, preuves version par version, message de l'assigné, décision tracée. */
export function TaskReview({ taskId }: { taskId: string }) {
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
        <p className="text-[17px] font-semibold text-ink">Revue indisponible</p>
        <p className="mt-1 text-[14px] text-ink-2">{errorMessage(task.error ?? proofs.error)}</p>
        <Link href={`/${slug}/reviews`} className="mt-5 inline-flex text-[14px] font-medium text-brand hover:underline">
          Retour aux revues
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
      <nav aria-label="Fil d'Ariane" className="v-crumb flex items-center gap-3 text-[14px] text-ink-2">
        <Link href={`/${slug}/reviews`} className="inline-flex h-9 items-center gap-2 rounded-button border border-line bg-surface px-3 font-medium text-ink transition-colors hover:bg-surface-2">
          <ArrowLeft className="size-4" aria-hidden />
          Retour
        </Link>
        <Link href={`/${slug}/reviews`} className="hover:text-brand">
          Revues
        </Link>
        <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
        <span aria-current="page" className="truncate text-ink">
          {t.title}
        </span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <h1 className="v-title text-[28px] font-bold tracking-[-0.02em] text-ink">{t.title}</h1>
        <span className="v-badge">{t.status === "submitted" ? <span className="inline-flex h-7 items-center rounded-full bg-[#F3E8FF] px-3 text-[14px] font-medium text-[#7E22CE]">Soumise pour validation</span> : <StatusBadge status={t.status} />}</span>
      </div>
      <div className="v-meta mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
        {current && (
          <span className="flex items-center gap-2.5">
            <Avatar name={people.name(current.submitted_by)} size={36} />
            <span className="text-[14px] leading-tight text-ink-2">
              Soumise par <strong className="font-semibold text-ink">{people.name(current.submitted_by)}</strong>
              <span className="block">le {formatDateTime(current.created_at)}</span>
            </span>
          </span>
        )}
        <span className="flex items-center gap-2 text-[14px] text-ink-2">
          <CalendarDays className="size-4" aria-hidden />
          Échéance :
          <span className={`rounded-md px-2 py-0.5 font-medium ${t.is_overdue ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#EFF6FF] text-ink"}`}>
            {formatDay(t.due_date)} — {relativeDay(t.due_date)}
          </span>
        </span>
        {submissions.length > 1 && <VersionPicker versions={submissions.map((s) => s.version)} value={current!.version} onChange={setVersion} />}
        <Link href={`/${slug}/tasks/${t.id}`} className="ml-auto inline-flex items-center gap-1.5 text-[14px] font-medium text-brand hover:underline">
          <ExternalLink className="size-4" aria-hidden />
          Voir la tâche
        </Link>
      </div>

      <div className="mt-5 grid items-start gap-5 min-[1200px]:grid-cols-[260px_minmax(0,1fr)_340px]">
        <div className="v-left space-y-5">
          <Criteria criteria={t.criteria} />
          <Card icon={MessageCircle} title={assignee === "—" ? "Message de l'assigné" : `Message de ${assignee}`}>
            <Swap k={current?.version ?? 0}>
              <p className="rounded-input bg-surface-2 px-3.5 py-3 text-[14px] whitespace-pre-line text-ink">{current?.message || "Aucun message joint à cette soumission."}</p>
            </Swap>
          </Card>
        </div>

        <section className="v-center rounded-card border border-line bg-surface p-5">
          <h2 className="text-[18px] font-semibold text-ink">Preuves attendues et soumises</h2>
          <p className="mt-0.5 mb-4 text-[13.5px] text-ink-2">Consultez les preuves fournies et vérifiez qu&apos;elles répondent aux exigences.</p>
          {!isLatest && (
            <p className="v-prev mb-3 inline-flex items-center gap-2 rounded-md bg-surface-2 px-2.5 py-1 text-[13px] text-ink-2">
              <Layers className="size-3.5" aria-hidden />
              Version précédente (v{current!.version})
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
            <Card icon={Info} title="Votre décision">
              <p className="text-[14px] text-ink-2">
                {isAssignee
                  ? "Vous ne pouvez pas décider d'un dossier qui vous concerne."
                  : t.status !== "submitted"
                    ? "Cette tâche n'est pas en attente de revue."
                    : "Seul le créateur de la tâche, son reviewer ou un décideur peut trancher."}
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
  const toast = useToast();
  return (
    <div role="radiogroup" aria-label="Version de la soumission" className="inline-flex rounded-button border border-line bg-surface p-0.5">
      {versions.map((v) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => v !== value && (onChange(v), toast(`Version v${v} affichée.`, "info"))}
          className={`h-8 rounded-[7px] px-3 text-[13.5px] font-medium transition-colors duration-200 ${v === value ? "bg-[#EFF6FF] text-[#1E3A8A]" : "text-ink-2 hover:text-ink"}`}
        >
          v{v}
        </button>
      ))}
    </div>
  );
}

function Criteria({ criteria }: { criteria: string[] }) {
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
        Critères de réussite
      </h2>
      {criteria.length ? (
        <>
          <p className="mt-1 text-[13.5px] text-ink-2">Vérifiez si les critères ci-dessous sont respectés pour cette tâche.</p>
          <ul className="mt-3 space-y-2">
            {criteria.map((c, i) => {
              const on = checked.has(i);
              return (
                <li key={i}>
                  <label className={`flex cursor-pointer items-start gap-3 rounded-input border px-3 py-2.5 text-[14px] transition-colors duration-200 ${on ? "border-[#BFDBFE] bg-[#F8FBFF]" : "border-line hover:bg-bg"}`}>
                    <input type="checkbox" checked={on} onChange={(e) => toggle(i, e.currentTarget)} className="mt-0.5 size-[18px] shrink-0 accent-brand" />
                    <span className="text-ink">{c}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-center">
            <span className="c-count inline-block rounded-full bg-[#EFF6FF] px-3 py-1 text-[13.5px] font-medium text-[#1E3A8A]">
              {checked.size} sur {criteria.length} vérifié{checked.size > 1 ? "s" : ""}
            </span>
          </p>
          <p className="mt-2 text-center text-[12px] text-ink-3">Aide à la revue, non enregistrée.</p>
        </>
      ) : (
        <p className="mt-2 text-[14px] text-ink-2">Aucun critère défini pour cette tâche.</p>
      )}
    </section>
  );
}

function Decision({ task, onDecided }: { task: Task; onDecided: () => void }) {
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
  const missing = option.field?.required && !reason ? (outcome === "question" ? "Écrivez votre question." : "Indiquez ce qu'il faut corriger.") : undefined;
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
          toast("Décision enregistrée avec succès.");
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
        <p className="k-done-text mt-3 text-[17px] font-semibold text-ink">Décision enregistrée</p>
        <p className="k-done-text mt-1 text-[14px] text-ink-2">
          {OUTCOME_TEXT[done]}. La décision et son motif restent dans l&apos;historique de la tâche.
        </p>
        <div className="k-done-cta mt-5 flex flex-wrap justify-center gap-2">
          <Button variant="secondary" onClick={() => router.push(`/${slug}/reviews`)}>
            Retour à la file
          </Button>
          {next && <Button onClick={() => router.push(`/${slug}/reviews/${next.task_id}`)}>Tâche suivante</Button>}
        </div>
      </section>
    );

  return (
    <section ref={root} className="rounded-card border border-line bg-surface p-5">
      <h2 className="text-[18px] font-semibold text-ink">Votre décision</h2>
      <p className="mt-0.5 text-[13.5px] text-ink-2">Choisissez la décision à appliquer à cette tâche.</p>
      <div role="radiogroup" aria-label="Décision" className="mt-4 space-y-3">
        {OPTIONS.map((o) => {
          const on = o.value === outcome;
          const tone = TONES[o.tone];
          return (
            <div key={o.value} data-opt={o.value} className={`k-opt rounded-card border transition-[border-color,background-color] duration-200 ${on ? tone.on : "border-line hover:border-[#94A3B8]"}`}>
              <button type="button" role="radio" aria-checked={on} onClick={() => pick(o.value)} disabled={review.isPending} className="flex w-full items-start gap-3 p-3.5 text-left">
                <span
                  className={`mt-2.5 grid size-[18px] shrink-0 place-items-center rounded-full border-2 transition-colors duration-150 after:size-2 after:rounded-full after:transition-transform after:duration-200 after:content-[''] ${on ? `${tone.dot} after:scale-100` : "border-[#CBD5E1] after:scale-0"}`}
                  aria-hidden
                />
                <span className={`k-opt-icon grid size-9 shrink-0 place-items-center rounded-full ${tone.icon}`}>
                  <o.icon className="size-[18px]" aria-hidden />
                </span>
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold text-ink">{o.title}</span>
                  <span className="block text-[13px] text-ink-2">{o.detail}</span>
                </span>
              </button>
              {on && o.field && (
                <div className="k-field overflow-hidden px-3.5 pb-3.5">
                  <label htmlFor={`k-${o.value}`} className="block text-[13.5px] font-semibold text-ink">
                    {o.field.label}
                    {o.field.required && <span className="text-danger-text"> *</span>}
                  </label>
                  <textarea
                    id={`k-${o.value}`}
                    value={reasons[o.value]}
                    onChange={(e) => setReasons((r) => ({ ...r, [o.value]: e.target.value }))}
                    rows={3}
                    maxLength={500}
                    disabled={review.isPending}
                    aria-invalid={tried && !!missing}
                    className={`mt-1.5 w-full resize-y rounded-input border bg-surface px-3 py-2 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)] ${tried && missing ? "border-[#F59E0B]" : "border-line"}`}
                  />
                  <FieldError message={tried ? missing : undefined} />
                </div>
              )}
            </div>
          );
        })}
      </div>
      <Button className="mt-4 h-12 w-full text-[16px] active:scale-[0.98]" onClick={send} loading={review.isPending}>
        {review.isPending ? "Envoi…" : "Envoyer la décision"}
      </Button>
      <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-ink-2">
        <Info className="size-3.5 shrink-0" aria-hidden />
        La décision et son motif restent dans l&apos;historique de la tâche.
      </p>
    </section>
  );
}

function PastReviews({ proofs, people }: { proofs: Proofs; people: People }) {
  const reviews = [...proofs.reviews].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return (
    <Card icon={History} title="Revues précédentes">
      {reviews.length ? (
        <ol className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className="flex gap-2.5 text-[14px]">
              <span className="mt-2 size-2 shrink-0 rounded-full bg-[#94A3B8]" aria-hidden />
              <span className="text-ink">
                <strong className="font-semibold">{formatDay(r.created_at.slice(0, 10))}</strong> — {OUTCOME_TEXT[r.outcome]} (v{r.version}) par <strong className="font-semibold">{people.name(r.reviewer_id)}</strong>
                {r.reason && <span className="mt-0.5 block text-ink-2">« {r.reason} »</span>}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-[14px] text-ink-2">Première revue de cette tâche.</p>
      )}
    </Card>
  );
}

function ReviewSkeleton() {
  return (
    <div aria-busy="true" aria-label="Chargement de la revue">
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
