"use client";

import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileText,
  Folder,
  Grid2x2,
  Home,
  Info,
  Layers,
  MessageCircleQuestion,
  MessageSquare,
  Paperclip,
  PencilLine,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Send,
  Target,
  Unlock,
  UserRound,
  UserRoundCheck,
  Users,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type ReactNode } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Spinner } from "@/components/ui/spinner";
import { errorMessage } from "@/lib/api";
import { TaskProofs } from "@/features/proofs/components/task-proofs";
import { proofProgress, useProofs } from "@/features/proofs/queries";
import {
  formatDateTime,
  formatDay,
  relativeDay,
  relativeTime,
  useAddComment,
  useComments,
  useEvents,
  useProjects,
  useTask,
  useWorkAreas,
  type Comment,
  type Task,
  type TaskEvent,
  type TaskStatus,
} from "../queries";
import { Avatar, PriorityBadge, StatusBadge, usePeople } from "./bits";
import { useMove } from "./use-move";
import { Link } from "@/i18n/navigation";

type People = ReturnType<typeof usePeople>;
type T = (key: string, values?: Record<string, string | number>) => string;

export function TaskDetail({ taskId }: { taskId: string }) {
  const td = useTranslations("detail");
  const tt = useTranslations("tasks");
  const { orgId, slug, me, membership } = useWorkspace();
  const task = useTask(orgId, taskId);
  const proofs = useProofs(orgId, taskId);
  const people = usePeople(orgId);
  const projects = useProjects(orgId);
  const areas = useWorkAreas(orgId);
  const events = useEvents(orgId, taskId);
  const root = useRef<HTMLDivElement>(null);

  const t = task.data;
  const ready = !!t;

  // Séquence d'entrée (spec 11, § 2.1) : fil d'Ariane, en-tête, colonne principale, puis colonne latérale.
  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) {
        gsap.from(root.current, { autoAlpha: 0, duration: 0.12 });
        return;
      }
      const tl = gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform" } });
      tl.from(".d-crumb > *", { autoAlpha: 0, y: -4, duration: 0.2, stagger: 0.035 }, 0.1)
        .from(".d-icon", { autoAlpha: 0, scale: 0.9, duration: 0.25, ease: "back.out(1.15)" }, 0.13)
        .from(".d-title", { autoAlpha: 0, y: 10, duration: 0.35 }, 0.18)
        .from(".d-meta > *", { autoAlpha: 0, scale: 0.95, duration: 0.22, stagger: 0.04, ease: "back.out(1.15)" }, 0.24)
        .from(".d-actions > *", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.04 }, 0.26)
        .from(".d-main > *", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.06 }, 0.3)
        .from(".d-side > *", { autoAlpha: 0, x: 12, duration: 0.35, stagger: 0.07 }, 0.38)
        .from(".d-crit-n", { autoAlpha: 0, scale: 0.85, duration: 0.22, stagger: 0.055, ease: "back.out(1.15)" }, 0.45)
        .from(".d-crit-t", { autoAlpha: 0, x: -5, duration: 0.25, stagger: 0.055 }, 0.48)
        .from(".d-row", { autoAlpha: 0, x: 5, duration: 0.22, stagger: 0.045 }, 0.48)
        .from(".d-side .avatar", { autoAlpha: 0, scale: 0.85, duration: 0.22, stagger: 0.035, ease: "back.out(1.15)" }, 0.6);
    },
    { scope: root, dependencies: [ready] },
  );

  if (task.isError && !t) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <p className="text-[17px] font-semibold text-ink">{td("notFound")}</p>
        <p className="mt-1 text-[14px] text-ink-2">{errorMessage(task.error)}</p>
        <Link href={`/${slug}/tasks`} className="mt-5 inline-flex text-[14px] font-medium text-brand hover:underline">
          {td("backToTasks")}
        </Link>
      </div>
    );
  }
  if (!t) return <DetailSkeleton />;

  const project = projects.data?.find((p) => p.id === t.project_id);
  const area = areas.data?.find((a) => a.id === t.work_area_id);
  const roles = membership.roles;
  const isAssignee = t.assignee_id === me.user_id;
  // Miroir de domain.can_review : l'API reste seule juge.
  const canReview =
    !isAssignee &&
    (roles.includes("admin") || roles.includes("decider") || (roles.includes("manager") && (t.created_by === me.user_id || t.reviewer_id === me.user_id)));

  return (
    <div ref={root} className="pb-10">
      <nav aria-label={td("breadcrumb")} className="d-crumb flex items-center gap-2 text-[13.5px] text-ink-2">
        <Link href={`/${slug}`} aria-label={td("home")} className="underline-offset-4 transition-colors duration-150 hover:text-brand hover:underline">
          <Home className="size-4" aria-hidden />
        </Link>
        <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
        <Link href={`/${slug}/tasks`} className="underline-offset-4 transition-colors duration-150 hover:text-brand hover:underline">
          {tt("title")}
        </Link>
        {project && (
          <>
            <span className="text-ink-3">/</span>
            <span>{project.name}</span>
          </>
        )}
        <ChevronRight className="size-3.5 text-ink-3" aria-hidden />
        <span aria-current="page" className="truncate text-ink">
          {t.title}
        </span>
      </nav>

      <Header task={t} isAssignee={isAssignee} canReview={canReview} missing={proofs.data ? (({ done, total }) => total - done)(proofProgress(proofs.data)) : 0} />

      <div className="mt-5 grid items-start gap-5 min-[1100px]:grid-cols-[minmax(0,1fr)_400px]">
        <div className="d-main flex min-w-0 flex-col gap-4">
          {t.open_blocker && (
            <div role="status" className="flex items-start gap-3 rounded-card border border-(--c-fde68a) bg-(--c-fffbeb) p-4">
              <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning-text" aria-hidden />
              <div className="text-[14px]">
                <p className="font-semibold text-(--c-92400e)">{tt("blockedReason", { reason: t.open_blocker.reason })}</p>
                <p className="mt-0.5 text-[13px] text-(--c-92400e)/80">
                  {td("blockerBy", { name: people.name(t.open_blocker.raised_by), when: relativeTime(t.open_blocker.raised_at) })}
                </p>
              </div>
            </div>
          )}
          {t.status === "cancelled" && t.cancel_reason && (
            <div role="status" className="flex items-start gap-3 rounded-card border border-line bg-surface-2 p-4 text-[14px] text-ink-2">
              <XCircle className="mt-0.5 size-5 shrink-0 text-ink-3" aria-hidden />
              <p>
                <span className="font-semibold text-ink">{td("cancelled")}</span>
                {t.cancel_reason}
              </p>
            </div>
          )}

          <Card icon={FileText} title={td("description")}>
            {t.description ? (
              <p className="text-[14.5px] leading-relaxed whitespace-pre-line text-ink">{t.description}</p>
            ) : (
              <p className="text-[14px] text-ink-3">{td("noDescription")}</p>
            )}
          </Card>

          <Card icon={Target} title={td("criteria")}>
            {t.criteria.length ? (
              <ol className="flex flex-col gap-1">
                {t.criteria.map((c, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-input px-1.5 py-1 transition-colors duration-150 hover:bg-(--c-f5f9ff)">
                    <span className="d-crit-n mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-surface-2 text-[12.5px] font-semibold text-ink">
                      {i + 1}
                    </span>
                    <span className="d-crit-t pt-0.5 text-[14.5px] text-ink">{c}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-[14px] text-ink-3">{td("noCriteria")}</p>
            )}
          </Card>

          <Card icon={Layers} title={td("proofs")}>
            <TaskProofs task={t} proofs={proofs.data} people={people} isAssignee={isAssignee} />
          </Card>

          <Conversation task={t} people={people} events={events.data ?? []} />
        </div>

        <aside className="d-side flex flex-col gap-4">
          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="flex items-center gap-2.5 text-[16.5px] font-semibold text-ink">
              <Info className="size-5 text-ink-2" aria-hidden />
              {td("details")}
            </h2>
            <dl className="mt-3">
              <Row icon={UserRound} label={td("assignedTo")}>
                <PersonValue name={people.name(t.assignee_id)} />
              </Row>
              <Row icon={UserRoundCheck} label={td("assignedBy")}>
                <PersonValue name={people.name(t.assigned_by)} sub={td("on", { date: formatDateTime(t.assigned_at) })} />
              </Row>
              <Row icon={Users} label={td("reviewer")}>
                {t.reviewer_id ? <PersonValue name={people.name(t.reviewer_id)} /> : <span className="text-ink-3">{td("notSet")}</span>}
              </Row>
              <Row icon={Folder} label={td("project")}>
                {project?.name ?? <span className="text-ink-3">{td("none")}</span>}
              </Row>
              <Row icon={Grid2x2} label={td("area")}>
                {area?.name ?? <span className="text-ink-3">{td("none")}</span>}
              </Row>
              <Row icon={CalendarDays} label={td("createdAt")}>
                {formatDateTime(t.created_at)}
              </Row>
              <Row icon={PencilLine} label={td("updatedAt")}>
                <Swap value={formatDateTime(t.updated_at)} />
              </Row>
            </dl>
          </section>

          <section className="rounded-card border border-line bg-surface p-5">
            <h2 className="flex items-center gap-2.5 text-[16.5px] font-semibold text-ink">
              <Clock3 className="size-5 text-ink-2" aria-hidden />
              {td("recent")}
            </h2>
            <Timeline events={(events.data ?? []).slice(0, 3)} people={people} className="mt-4" />
          </section>
        </aside>
      </div>
    </div>
  );
}

// --- En-tête ------------------------------------------------------------------------

function Header({ task, isAssignee, canReview, missing }: { task: Task; isAssignee: boolean; canReview: boolean; missing: number }) {
  const td = useTranslations("detail");
  const { orgId, slug } = useWorkspace();
  const { move, dialog, pending } = useMove(orgId);
  const head = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<TaskStatus | null>(null);

  const shownStatus = useRef(task.status);

  // Badge de statut : l'ancien libellé s'efface, le nouveau apparaît (250 ms). Seulement sur un vrai changement
  // (comparaison de valeur, sûre même quand React rejoue l'effet en mode strict).
  useGSAP(
    () => {
      if (shownStatus.current === task.status) return;
      shownStatus.current = task.status;
      if (prefersReducedMotion()) return;
      gsap.fromTo(".d-status", { autoAlpha: 0, scale: 0.95 }, { autoAlpha: 1, scale: 1, duration: 0.25, ease: "power2.inOut" });
      gsap.from(".d-done-check", { scale: 0.6, autoAlpha: 0, duration: 0.22, ease: "back.out(1.15)" });
    },
    { scope: head, dependencies: [task.status], revertOnUpdate: false },
  );

  async function go(status: TaskStatus, button: HTMLButtonElement) {
    setBusy(status);
    const ok = await move(task, status, { side: status === "blocked" });
    setBusy(null);
    // Échec : secousse horizontale légère (le message vient du toast).
    if (!ok && !prefersReducedMotion()) gsap.fromTo(button, { x: 0 }, { keyframes: { x: [-3, 3, 0] }, duration: 0.25, ease: "power2.inOut" });
  }

  const open = task.status === "todo" || task.status === "in_progress" || task.status === "changes_requested";
  const actions: ReactNode[] = [];
  if (isAssignee && open) {
    actions.push(
      <Button key="block" variant="secondary" onClick={(e) => go("blocked", e.currentTarget)} disabled={pending}>
        <AlertTriangle className="size-4" aria-hidden />
        {td("raiseBlocker")}
      </Button>,
    );
  }
  if (isAssignee && task.status === "blocked") {
    actions.push(
      <Button key="lift" variant="secondary" onClick={(e) => go("in_progress", e.currentTarget)} loading={busy === "in_progress"}>
        {busy !== "in_progress" && <Unlock className="size-4" aria-hidden />}
        {td("liftBlocker")}
      </Button>,
    );
  }
  if (isAssignee && task.status === "todo") {
    actions.push(
      <Button key="start" onClick={(e) => go("in_progress", e.currentTarget)} loading={busy === "in_progress"}>
        {busy !== "in_progress" && <Play className="size-4" aria-hidden />}
        {td("start")}
      </Button>,
    );
  }
  if (isAssignee && (task.status === "in_progress" || task.status === "changes_requested") && missing > 0) {
    actions.push(
      <Tip key="submit-off" text={td("missingProofs", { count: missing })}>
        <Button disabled aria-disabled>
          <Send className="size-4" aria-hidden />
          {td("submit")}
          <Info className="size-4 opacity-80" aria-hidden />
        </Button>
      </Tip>,
    );
  } else if (isAssignee && (task.status === "in_progress" || task.status === "changes_requested")) {
    actions.push(
      <Button key="submit" onClick={(e) => go("submitted", e.currentTarget)} loading={busy === "submitted"}>
        {busy !== "submitted" && <Send className="size-4" aria-hidden />}
        {td("submit")}
      </Button>,
    );
  }
  if (isAssignee && task.status === "blocked") {
    actions.push(
      <Tip key="submit-off" text={td("liftFirst")}>
        <Button disabled aria-disabled>
          <Send className="size-4" aria-hidden />
          {td("submit")}
          <Info className="size-4 opacity-80" aria-hidden />
        </Button>
      </Tip>,
    );
  }
  if (isAssignee && task.status === "submitted") {
    actions.push(
      <span key="sent" role="status" className="inline-flex h-10 items-center gap-2 rounded-button bg-(--c-ede9fe) px-4 text-[14.5px] font-medium text-(--c-6d28d9)">
        <Check className="d-done-check size-4" aria-hidden />
        {td("submitted")}
      </span>,
    );
  }
  if (canReview && task.status === "submitted") {
    actions.push(
      <Button key="fix" variant="secondary" onClick={(e) => go("changes_requested", e.currentTarget)} disabled={pending}>
        <RotateCcw className="size-4" aria-hidden />
        {td("requestChanges")}
      </Button>,
      <Button key="ok" onClick={(e) => go("validated", e.currentTarget)} loading={busy === "validated"}>
        {busy !== "validated" && <CheckCircle2 className="size-4" aria-hidden />}
        {td("validate")}
      </Button>,
    );
  }

  return (
    <div ref={head} className="mt-4 flex flex-wrap items-start gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <Link
          href={`/${slug}/tasks`}
          aria-label={td("backToTasks")}
          className="mt-2 grid size-9 shrink-0 place-items-center rounded-input border border-line bg-surface text-ink-2 transition-colors duration-150 hover:border-(--c-cbd5e1) hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden />
        </Link>
        <span className="d-icon grid size-12 shrink-0 place-items-center rounded-card bg-(--c-eff6ff) text-brand">
          <FileText className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <h1 className="d-title text-[26px] leading-tight font-semibold tracking-[-0.01em] text-ink">{task.title}</h1>
          <div className="d-meta mt-2 flex flex-wrap items-center gap-2">
            <StatusBadge key={task.status} status={task.status} className="d-status" />
            <PriorityBadge priority={task.priority} />
            <span className="mx-1 h-5 w-px bg-line" aria-hidden />
            <span className={`inline-flex items-center gap-2 text-[14.5px] ${task.is_overdue ? "font-medium text-(--c-92400e)" : "text-ink"}`}>
              <CalendarDays className="size-4 text-ink-2" aria-hidden />
              <Swap value={`${formatDay(task.due_date)} — ${relativeDay(task.due_date)}`} />
              {task.is_overdue && <span className="rounded-md bg-(--c-fef3c7) px-2 py-0.5 text-[12.5px]">{td("overdue")}</span>}
            </span>
          </div>
        </div>
      </div>
      {actions.length > 0 && <div className="d-actions flex flex-wrap items-center gap-2.5">{actions}</div>}
      {dialog}
    </div>
  );
}

/** Infobulle (survol après 150 ms, ou focus clavier immédiat). */
function Tip({ text, children }: { text: string; children: ReactNode }) {
  const root = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = (delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const tip = root.current?.querySelector(".tip");
      gsap.fromTo(tip ?? [], { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 4 }, { autoAlpha: 1, y: 0, duration: 0.18, ease: "power2.out" });
    }, delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    gsap.to(root.current?.querySelector(".tip") ?? [], { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 3, duration: 0.15, ease: "power2.in" });
  };
  return (
    <span ref={root} tabIndex={0} className="relative inline-flex rounded-button outline-none" onMouseEnter={() => show(150)} onMouseLeave={hide} onFocus={() => show(0)} onBlur={hide}>
      {children}
      <span role="tooltip" className="tip invisible absolute right-0 bottom-full mb-2 w-max max-w-[280px] rounded-input bg-navy px-3 py-2 text-[13px] text-white opacity-0 shadow-lg">
        {text}
      </span>
    </span>
  );
}

/** Valeur qui change : l'ancienne s'efface, la nouvelle apparaît (250 ms). */
function Swap({ value }: { value: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  useGSAP(
    () => {
      if (shown.current === value) return;
      shown.current = value;
      if (prefersReducedMotion()) return;
      gsap.fromTo(el.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: "power2.inOut" });
    },
    { dependencies: [value] },
  );
  return <span ref={el}>{value}</span>;
}

// --- Cartes ---------------------------------------------------------------------------

function Card({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <section className="rounded-card border border-line bg-surface p-5 transition-colors duration-200 hover:border-(--c-c7d7fe)">
      <h2 className="mb-3 flex items-center gap-2.5 text-[16.5px] font-semibold text-ink">
        <Icon className="size-5 text-ink-2" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="d-row grid grid-cols-[165px_minmax(0,1fr)] items-center gap-3 border-b border-line py-2.5 last:border-0">
      <dt className="flex items-center gap-2.5 text-[13.5px] text-ink-2">
        <Icon className="size-4 shrink-0" aria-hidden />
        {label}
      </dt>
      <dd className="min-w-0 text-[14px] text-ink">{children}</dd>
    </div>
  );
}

function PersonValue({ name, sub }: { name: string; sub?: string }) {
  return (
    <span className="group flex min-w-0 items-center gap-2.5">
      <Avatar name={name} size={30} className="group-hover:scale-[1.04]" />
      <span className="min-w-0">
        <span className="block truncate transition-colors duration-150 group-hover:text-brand">{name}</span>
        {sub && <span className="block text-[12.5px] text-ink-2">{sub}</span>}
      </span>
    </span>
  );
}

// --- Historique -----------------------------------------------------------------------

const UPDATED_FIELDS = new Set(["title", "description", "priority", "project_id", "work_area_id", "reviewer_id"]);
const STATUS_EVENTS: Partial<Record<TaskStatus, LucideIcon>> = {
  in_progress: Play,
  todo: RotateCcw,
  submitted: Send,
  validated: CheckCircle2,
  changes_requested: RotateCcw,
  cancelled: XCircle,
};

function describe(e: TaskEvent, name: People["name"], t: T, tl: T): { icon: LucideIcon; title: string; detail?: string } {
  const d = e.data as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const short = (iso: string) => formatDay(iso).replace(/ \d{4}$/, "");
  switch (e.kind) {
    case "created":
      return { icon: Plus, title: t("ev.created", { name: name(str(d.assignee_id)) }) };
    case "assigned":
      return { icon: UserRound, title: t("ev.assigned", { name: name(str(d.to)) }) };
    case "due_date_changed":
      return { icon: CalendarDays, title: t("ev.dueChanged", { from: short(str(d.from)), to: short(str(d.to)) }) };
    case "criteria_changed": {
      const diff = (Array.isArray(d.to) ? d.to.length : 0) - (Array.isArray(d.from) ? d.from.length : 0);
      return { icon: Target, title: t(diff > 0 ? "ev.criterionAdded" : diff < 0 ? "ev.criterionRemoved" : "ev.criteriaChanged") };
    }
    case "updated": {
      const fields = Array.isArray(d.fields) ? d.fields.map((f) => (UPDATED_FIELDS.has(String(f)) ? t(`fields.${String(f)}`) : String(f))) : [];
      return { icon: PencilLine, title: t("ev.updated"), detail: fields.join(", ") || undefined };
    }
    case "blocker_raised":
      return { icon: AlertTriangle, title: t("ev.blockerRaised"), detail: str(d.reason) };
    case "blocker_lifted":
      return { icon: Unlock, title: t("ev.blockerLifted") };
    case "status_changed": {
      const to = str(d.to) as TaskStatus;
      const icon = STATUS_EVENTS[to];
      const title = icon ? t(`ev.to.${to}`) : t("ev.status", { status: tl(`status.${to}`) });
      return { icon: icon ?? Clock3, title, detail: str(d.reason) || undefined };
    }
    case "proofs_changed":
      return { icon: Layers, title: t("ev.proofsChanged") };
    case "proof_added":
      return { icon: Paperclip, title: t("ev.proofAdded"), detail: str(d.requirement) };
    case "alternative_proposed":
      return { icon: Repeat, title: t("ev.altProposed"), detail: `${str(d.requirement)} → ${str(d.alternative)}` };
    case "alternative_accepted":
      return { icon: CheckCircle2, title: t("ev.altAccepted"), detail: str(d.alternative) };
    case "alternative_refused":
      return { icon: XCircle, title: t("ev.altRefused"), detail: str(d.reason) || undefined };
    case "review_question":
      return { icon: MessageCircleQuestion, title: t("ev.reviewQuestion"), detail: str(d.reason) };
    default:
      return { icon: Clock3, title: t("ev.other") };
  }
}

/** Frise verticale : un événement nouveau s'insère en haut et pousse doucement les autres. */
function Timeline({ events, people, className = "" }: { events: TaskEvent[]; people: People; className?: string }) {
  const td = useTranslations("detail");
  const tl = useTranslations("labels");
  const root = useRef<HTMLOListElement>(null);
  const seen = useRef<Set<string> | null>(null);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      if (seen.current === null) {
        seen.current = new Set(events.map((e) => e.id));
        if (reduce || !events.length) return;
        gsap.from(".tl-line", { scaleY: 0, transformOrigin: "top", duration: 0.35, ease: "power3.out", delay: 0.55 });
        gsap.from(".tl-dot", { scale: 0.7, autoAlpha: 0, duration: 0.2, stagger: 0.08, ease: "back.out(1.1)", delay: 0.6 });
        gsap.from(".tl-text", { x: 6, autoAlpha: 0, duration: 0.25, stagger: 0.08, delay: 0.65 });
        return;
      }
      const fresh = events.filter((e) => !seen.current!.has(e.id));
      fresh.forEach((e) => seen.current!.add(e.id));
      if (reduce) return;
      for (const e of fresh) {
        const li = root.current?.querySelector(`[data-id="${e.id}"]`);
        if (!li) continue;
        gsap.from(li, { height: 0, autoAlpha: 0, y: -10, scale: 0.98, duration: 0.3, ease: "power3.out", clearProps: "all" });
        gsap.from(li.querySelector(".tl-dot"), { scale: 0.5, autoAlpha: 0, duration: 0.22, delay: 0.05, ease: "back.out(1.2)" });
        gsap.from(li.querySelector(".tl-text"), { x: -5, autoAlpha: 0, duration: 0.25, delay: 0.09 });
      }
    },
    { scope: root, dependencies: [events.map((e) => e.id).join()], revertOnUpdate: false },
  );

  if (!events.length) return <p className={`text-[14px] text-ink-3 ${className}`}>{td("noEvents")}</p>;
  return (
    <ol ref={root} className={`relative ${className}`}>
      <span className="tl-line absolute top-3 bottom-3 left-[7px] w-0.5 bg-(--c-bfdbfe)" aria-hidden />
      {events.map((e, i) => {
        const { icon: Icon, title, detail } = describe(e, people.name, td, tl);
        return (
          <li key={e.id} data-id={e.id} className="relative overflow-hidden">
            <div className="flex gap-3 border-b border-line py-3 pl-7 last:border-0">
              <span
                className={`tl-dot absolute top-[18px] left-0 size-4 rounded-full border-2 border-brand ${i === 0 ? "bg-brand shadow-[0_0_0_3px_#DBEAFE]" : "bg-surface"}`}
                aria-hidden
              />
              <span className="grid size-9 shrink-0 place-items-center rounded-input bg-surface-2 text-ink-2">
                <Icon className="size-4" aria-hidden />
              </span>
              <div className="tl-text min-w-0">
                <p className="text-[14px] font-semibold text-ink">{title}</p>
                <p className="text-[13px] text-ink-2">{td("by", { name: people.name(e.actor_id) })}</p>
                {detail && <p className="mt-0.5 line-clamp-2 text-[13px] text-ink-2">{td("quoted", { text: detail })}</p>}
                <p className="mt-0.5 text-[12.5px] text-ink-3">{formatDateTime(e.occurred_at)}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// --- Commentaires / Historique ---------------------------------------------------------------

type Pending = { key: string; body: string; state: "sending" | "failed" };

function Conversation({ task, people, events }: { task: Task; people: People; events: TaskEvent[] }) {
  const td = useTranslations("detail");
  const { orgId, me } = useWorkspace();
  const comments = useComments(orgId, task.id);
  const add = useAddComment(orgId, task.id);
  const [tab, setTab] = useState<"comments" | "history">("comments");
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<Pending[]>([]);
  const [settled, setSettled] = useState<Set<string>>(() => new Set());
  const box = useRef<HTMLDivElement>(null);
  const lastHeight = useRef(0);

  // Changement d'onglet : fondu du nouveau contenu et hauteur interpolée (250 ms).
  useGSAP(
    () => {
      const panels = box.current;
      if (!panels || !lastHeight.current) return;
      const reduce = prefersReducedMotion();
      const to = panels.offsetHeight;
      if (!reduce) gsap.fromTo(panels, { height: lastHeight.current }, { height: to, duration: 0.25, ease: "power2.inOut", clearProps: "height" });
      gsap.fromTo(panels.querySelector(`[data-panel="${tab}"]`), { autoAlpha: 0, y: reduce ? 0 : 6 }, { autoAlpha: 1, y: 0, duration: reduce ? 0.1 : 0.25, ease: "power3.out" });
      lastHeight.current = 0;
    },
    { dependencies: [tab] },
  );

  async function send(body: string, key = crypto.randomUUID()) {
    setPending((list) => [...list.filter((p) => p.key !== key), { key, body, state: "sending" }]);
    try {
      const created = await add.mutateAsync(body);
      setSettled((s) => new Set(s).add(created.id));
      setPending((list) => list.filter((p) => p.key !== key));
    } catch {
      // Jamais d'effacement silencieux : le texte reste, avec Réessayer.
      setPending((list) => list.map((p) => (p.key === key ? { ...p, state: "failed" } : p)));
    }
  }

  function submit() {
    const body = draft.trim();
    if (!body) return;
    setDraft("");
    void send(body);
  }

  const list = comments.data ?? [];
  const count = list.length + pending.filter((p) => p.state === "sending").length;

  return (
    <section className="rounded-card border border-line bg-surface p-3">
      <Segmented
        label={td("convLabel")}
        value={tab}
        onChange={(v) => {
          lastHeight.current = box.current?.offsetHeight ?? 0;
          setTab(v);
        }}
        inactiveClassName="border-line bg-surface"
        items={[
          {
            value: "comments",
            label: td("comments"),
            icon: <MessageSquare className="size-4" aria-hidden />,
            badge: <CountUp value={count} className="ml-1.5 rounded-full bg-white/25 px-1.5 text-[12px]" />,
          },
          {
            value: "history",
            label: td("history"),
            icon: <Clock3 className="size-4" aria-hidden />,
            badge: <CountUp value={events.length} className="ml-1.5 rounded-full bg-surface-2 px-1.5 text-[12px] text-ink" />,
          },
        ]}
      />
      <div ref={box} className="mt-3 overflow-hidden border-t border-line">
        <div data-panel="comments" hidden={tab !== "comments"}>
          {comments.isLoading ? (
            <div className="flex flex-col gap-3 p-3">
              {[0, 1].map((i) => (
                <div key={i} className="flex gap-3">
                  <span className="sl-shimmer size-8 rounded-full" />
                  <span className="sl-shimmer h-10 flex-1 rounded" />
                </div>
              ))}
            </div>
          ) : list.length === 0 && pending.length === 0 ? (
            <p className="px-3 py-6 text-center text-[14px] text-ink-3">{td("noComments")}</p>
          ) : (
            <ul className="flex flex-col py-1">
              {list.map((c, i) => (
                <CommentItem key={c.id} comment={c} name={people.name(c.author_id)} delay={settled.has(c.id) ? null : i * 0.06} />
              ))}
              {pending.map((p) => (
                <PendingItem
                  key={p.key}
                  pending={p}
                  name={people.name(me.user_id)}
                  onRetry={() => send(p.body, p.key)}
                  onDrop={() => setPending((l) => l.filter((x) => x.key !== p.key))}
                />
              ))}
            </ul>
          )}
          <form
            className="flex items-end gap-2.5 border-t border-line px-1 pt-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <MessageSquare className="mb-2.5 size-5 shrink-0 text-ink-3" aria-hidden />
            <textarea
              aria-label={td("writeComment")}
              placeholder={td("writePlaceholder")}
              value={draft}
              rows={1}
              maxLength={5000}
              onChange={(e) => {
                setDraft(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 160)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                  (e.target as HTMLTextAreaElement).style.height = "auto";
                }
              }}
              className="min-h-10 flex-1 resize-none rounded-input border border-line bg-surface px-3 py-2 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow,height] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)] focus:placeholder:opacity-70"
            />
            <Button type="submit" disabled={!draft.trim()}>
              {td("comment")}
            </Button>
          </form>
        </div>
        <div data-panel="history" hidden={tab !== "history"} className="px-2">
          <Timeline events={events} people={people} className="py-1" />
        </div>
      </div>
    </section>
  );
}

function CommentItem({ comment, name, delay }: { comment: Comment; name: string; delay: number | null }) {
  const el = useRef<HTMLLIElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Commentaire confirmé après envoi optimiste : seule l'opacité remonte (0,75 → 1).
      if (delay === null) return void gsap.fromTo(el.current, { opacity: 0.75 }, { opacity: 1, duration: 0.2 });
      const tl = gsap.timeline({ delay: 0.6 + delay, defaults: { ease: "power3.out" } });
      tl.from(el.current, { y: 8, autoAlpha: 0, duration: 0.25 })
        .from(".avatar", { scale: 0.9, autoAlpha: 0, duration: 0.2, ease: "back.out(1.1)" }, 0)
        .from(".c-body", { y: 3, autoAlpha: 0, duration: 0.22 }, 0.04);
    },
    { scope: el },
  );
  return (
    <li ref={el} className="flex gap-3 px-2 py-2">
      <Avatar name={name} size={32} />
      <div className="min-w-0">
        <p className="text-[13.5px]">
          <span className="font-semibold text-ink">{name}</span>
          <span className="ml-2 text-ink-3" title={formatDateTime(comment.created_at)}>
            {relativeTime(comment.created_at)}
          </span>
        </p>
        <p className="c-body text-[14px] whitespace-pre-line text-ink">{comment.body}</p>
      </div>
    </li>
  );
}

function PendingItem({ pending, name, onRetry, onDrop }: { pending: Pending; name: string; onRetry: () => void; onDrop: () => void }) {
  const td = useTranslations("detail");
  const tc = useTranslations("common");
  const el = useRef<HTMLLIElement>(null);
  const failed = pending.state === "failed";
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (!failed) {
        gsap.from(el.current, { y: 12, autoAlpha: 0, duration: 0.3, ease: "power3.out" });
        gsap.from(".avatar", { scale: 0.85, autoAlpha: 0, duration: 0.22, ease: "back.out(1.15)" });
      } else {
        gsap.from(".c-error", { y: -4, autoAlpha: 0, duration: 0.22, ease: "power3.out" });
      }
    },
    { scope: el, dependencies: [failed] },
  );
  return (
    <li ref={el} className={`flex gap-3 rounded-input px-2 py-2 transition-colors duration-200 ${failed ? "border border-(--c-fde68a) bg-(--c-fffbeb)" : "opacity-75"}`}>
      <Avatar name={name} size={32} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-[13.5px]">
          <span className="font-semibold text-ink">{name}</span>
          {failed ? (
            <AlertTriangle className="size-3.5 text-warning-text" aria-hidden />
          ) : (
            <span className="inline-flex items-center gap-1 text-ink-3">
              <Spinner className="size-3" /> {tc("sending")}
            </span>
          )}
        </p>
        <p className="text-[14px] whitespace-pre-line text-ink">{pending.body}</p>
        {failed && (
          <p role="alert" className="c-error mt-1 flex items-center gap-3 text-[13px] text-warning-text">
            {td("notSent")}
            <button type="button" onClick={onRetry} className="font-medium underline-offset-2 hover:underline">
              {tc("retry")}
            </button>
            <button type="button" onClick={onDrop} className="text-ink-2 underline-offset-2 hover:underline">
              {td("drop")}
            </button>
          </p>
        )}
      </div>
    </li>
  );
}

function DetailSkeleton() {
  const td = useTranslations("detail");
  return (
    <div aria-busy="true" aria-label={td("loading")}>
      <span className="sl-shimmer block h-4 w-72 rounded" />
      <div className="mt-5 flex items-center gap-3">
        <span className="sl-shimmer size-12 rounded-card" />
        <div className="flex-1">
          <span className="sl-shimmer block h-7 w-[45%] rounded" />
          <span className="sl-shimmer mt-2 block h-5 w-64 rounded" />
        </div>
      </div>
      <div className="mt-6 grid gap-5 min-[1100px]:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex flex-col gap-4">
          {[90, 130, 110, 200].map((h) => (
            <span key={h} className="sl-shimmer block rounded-card" style={{ height: h }} />
          ))}
        </div>
        <div className="flex flex-col gap-4">
          <span className="sl-shimmer block h-80 rounded-card" />
          <span className="sl-shimmer block h-60 rounded-card" />
        </div>
      </div>
    </div>
  );
}
