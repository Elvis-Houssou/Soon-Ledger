"use client";

import { Check, CheckCircle2, ChevronUp, ClipboardCheck, Clock3, Folder, Inbox, ListChecks, MessageSquareWarning, RotateCw, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { useDecideAlternative, useReviewBoard, type PendingAlternative, type QueueItem, type ReviewBoard } from "@/features/proofs/queries";
import { Avatar, OverdueBadge, usePeople } from "@/features/tasks/components/bits";
import { formatDateTime, formatDay, relativeTime, useProjects, useTasks, type Task } from "@/features/tasks/queries";
import { Link } from "@/i18n/navigation";

type Tab = "queue" | "alternatives" | "done";
type People = ReturnType<typeof usePeople>;
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Écran 13 : ce qui attend une décision de l'utilisateur, et ce qu'il a déjà tranché. */
export function ReviewsPage() {
  const tr = useTranslations("reviews");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const board = useReviewBoard(orgId);
  const tasks = useTasks(orgId);
  const projects = useProjects(orgId);
  const people = usePeople(orgId);
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("queue");
  const [q, setQ] = useState("");
  const [project, setProject] = useState("all");

  const byId = useMemo(() => new Map((tasks.data ?? []).map((t) => [t.id, t])), [tasks.data]);
  const keep = (taskId: string) => {
    const t = byId.get(taskId);
    if (!t) return false;
    if (project !== "all" && (t.project_id ?? "none") !== project) return false;
    return !q.trim() || fold(t.title).includes(fold(q.trim()));
  };
  const data = board.data;
  const queue = (data?.to_review ?? []).filter((i) => keep(i.task_id));
  const alternatives = (data?.alternatives ?? []).filter((a) => keep(a.task_id));
  const done = (data?.reviewed ?? []).filter((r) => keep(r.task_id));
  const ready = !!data && !!tasks.data;
  const projectName = (id: string | null) => (projects.data ?? []).find((p) => p.id === id)?.name ?? null;

  useGSAP(
    () => {
      if (!ready) return;
      if (prefersReducedMotion()) return void gsap.from(root.current, { autoAlpha: 0, duration: 0.1 });
      gsap
        .timeline()
        .from(".r-title", { autoAlpha: 0, y: 14, duration: 0.4 }, 0.15)
        .from(".r-count", { autoAlpha: 0, scale: 0.8, duration: 0.35, ease: "back.out(1.4)" }, 0.22)
        .from(".r-sub", { autoAlpha: 0, y: 8, duration: 0.3, ease: "power2.out" }, 0.24)
        .from(".r-tab", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.04, ease: "power2.out" }, 0.3)
        .from(".r-indicator", { scaleX: 0, duration: 0.35 }, 0.45)
        .from(".r-filter", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.04, ease: "power2.out", clearProps: "transform" }, 0.38)
        .from(".r-week", { autoAlpha: 0, x: 12, duration: 0.4 }, 0.45)
        .from(".r-stat", { autoAlpha: 0, y: 8, scale: 0.98, duration: 0.3, stagger: 0.07, ease: "power2.out" }, 0.5);
    },
    { scope: root, dependencies: [ready] },
  );

  // Indicateur bleu : suit la position et la largeur réelles de l'onglet actif.
  useLayoutEffect(() => {
    const target = root.current?.querySelector<HTMLElement>(`[data-tab="${tab}"]`);
    const bar = root.current?.querySelector(".r-indicator");
    if (target && bar) gsap.to(bar, { x: target.offsetLeft, width: target.offsetWidth, duration: prefersReducedMotion() ? 0 : 0.35, ease: "power3.inOut" });
  }, [tab, ready, data?.to_review.length, data?.alternatives.length]);

  const pick = (t: Tab) => {
    setTab(t);
    if (!prefersReducedMotion()) gsap.fromTo(`[data-tab="${t}"] .r-tab-count`, { scale: 1 }, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, delay: 0.05 });
  };

  if (board.isError)
    return (
      <div role="alert" className="rounded-card border border-line bg-surface p-6 text-center">
        <p className="text-ink">{errorMessage(board.error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => board.refetch()}>
          {tc("retry")}
        </Button>
      </div>
    );
  if (!ready) return <ReviewsSkeleton />;

  const tabs: { key: Tab; count?: number }[] = [
    { key: "queue", count: data.to_review.length },
    { key: "alternatives", count: data.alternatives.length },
    { key: "done" },
  ];

  return (
    <div ref={root} className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        <h1 className="r-title flex items-center gap-3 text-[30px] font-bold tracking-[-0.02em] text-ink">
          {tr("title")}
          <span className="r-count grid h-8 min-w-10 place-items-center rounded-full bg-(--c-dbeafe) px-2.5 text-[17px] font-semibold text-(--c-1d4ed8)">
            <CountUp value={data.to_review.length + data.alternatives.length} />
          </span>
        </h1>
        <p className="r-sub mt-1 text-[15.5px] text-ink-2">{tr("subtitle")}</p>

        <div role="tablist" aria-label={tr("title")} className="relative mt-5 flex gap-6 overflow-x-auto border-b border-line">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              data-tab={t.key}
              onClick={() => pick(t.key)}
              className={`r-tab flex shrink-0 items-center gap-2 px-1 pb-2.5 text-[15.5px] transition-colors duration-200 ${tab === t.key ? "font-semibold text-brand" : "text-ink-2 hover:text-ink"}`}
            >
              {tr(`tabs.${t.key}`)}
              {!!t.count && <span className={`r-tab-count grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[13px] font-semibold ${tab === t.key ? "bg-(--c-dbeafe) text-(--c-1d4ed8)" : "bg-surface-2 text-ink-2"}`}>{t.count}</span>}
            </button>
          ))}
          <span className="r-indicator absolute bottom-0 left-0 h-[3px] w-0 origin-left rounded-full bg-brand" aria-hidden />
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <label className="r-filter relative">
            <span className="sr-only">{tr("searchLabel")}</span>
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tr("searchPlaceholder")}
              className="h-10 w-full rounded-input border border-line bg-surface pr-9 pl-9 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-2 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} className="absolute top-1/2 right-2 -translate-y-1/2 rounded p-1 text-ink-2 hover:text-brand" aria-label={tc("clearSearch")}>
                <X className="size-4" aria-hidden />
              </button>
            )}
          </label>
          <SelectMenu
            className="r-filter"
            label={tr("project")}
            prefix={tr("project")}
            icon={<Folder className="size-4 text-ink-2" aria-hidden />}
            value={project}
            options={[{ value: "all", label: tc("all") }, ...(projects.data ?? []).map((p) => ({ value: p.id, label: p.name })), { value: "none", label: tr("noProject") }]}
            onChange={setProject}
          />
        </div>

        <TabSwap tab={tab}>
          {tab === "queue" && (
            <>
              {queue.length ? (
                <ul className="space-y-3">
                  {queue.map((item, i) => (
                    <QueueRow key={item.task_id} item={item} task={byId.get(item.task_id)!} project={projectName(byId.get(item.task_id)!.project_id)} people={people} index={i} />
                  ))}
                </ul>
              ) : (
                <Empty filtered={!!q || project !== "all"} onRefresh={() => board.refetch()} title={tr("empty.queueTitle")} detail={tr("empty.queueDetail")} />
              )}
              {!!alternatives.length && <AlternativesCard items={alternatives} byId={byId} people={people} collapsible />}
            </>
          )}
          {tab === "alternatives" &&
            (alternatives.length ? (
              <AlternativesCard items={alternatives} byId={byId} people={people} />
            ) : (
              <Empty filtered={!!q || project !== "all"} onRefresh={() => board.refetch()} title={tr("empty.altTitle")} detail={tr("empty.altDetail")} />
            ))}
          {tab === "done" && (done.length ? <DoneList items={done} byId={byId} people={people} /> : <Empty filtered={!!q || project !== "all"} onRefresh={() => board.refetch()} title={tr("empty.doneTitle")} detail={tr("empty.doneDetail")} />)}
        </TabSwap>
      </div>

      <Week week={data.week} />
    </div>
  );
}

/** Changement d'onglet : le nouveau contenu arrive (fondu, y 7 → 0) ; l'onglet actif change sans attendre. */
function TabSwap({ tab, children }: { tab: Tab; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useGSAP(
    () => {
      if (first.current) return void (first.current = false);
      gsap.fromTo(box.current, { autoAlpha: 0, y: prefersReducedMotion() ? 0 : 7 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out", clearProps: "transform" });
    },
    { dependencies: [tab] },
  );
  return (
    <div ref={box} className="mt-4 space-y-5">
      {children}
    </div>
  );
}

function QueueRow({ item, task, project, people, index }: { item: QueueItem; task: Task; project: string | null; people: People; index: number }) {
  const tr = useTranslations("reviews");
  const { slug } = useWorkspace();
  const row = useRef<HTMLLIElement>(null);
  const ratio = item.total ? item.done / item.total : 1;
  const assignee = people.name(task.assignee_id);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const at = 0.45 + index * 0.06;
      gsap
        .timeline({ delay: at })
        .from(row.current, { autoAlpha: 0, y: 16, scale: 0.985, duration: 0.4 })
        .from(".q-icon", { scale: 0.85, duration: 0.3, ease: "back.out(1.2)" }, 0.07)
        .from(".avatar", { autoAlpha: 0, scale: 0.85, duration: 0.3, ease: "back.out(1.3)" }, 0.1)
        .from(".q-bar", { scaleX: 0, duration: 0.5 }, 0.22)
        .from(".badge, .q-version", { autoAlpha: 0, scale: 0.88, duration: 0.28, ease: "back.out(1.2)" }, 0.28)
        .from(".q-cta", { autoAlpha: 0, scale: 0.94, duration: 0.3, ease: "back.out(1.2)" }, 0.21);
    },
    { scope: row },
  );

  return (
    <li
      ref={row}
      className="group grid items-center gap-x-4 gap-y-3 rounded-card border border-line bg-surface p-3.5 shadow-[0_1px_2px_rgb(15_23_42/0.04)] transition-[background-color,border-color,box-shadow] duration-200 hover:border-(--c-bfdbfe) hover:bg-(--c-fbfdff) hover:shadow-[0_6px_18px_-10px_rgb(15_23_42/0.25)] md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_auto_minmax(0,1.1fr)_auto_auto]"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="q-icon grid size-12 shrink-0 place-items-center rounded-xl bg-(--c-eff6ff) text-brand transition-[translate,scale,rotate] duration-200 group-hover:scale-[1.04]">
          <ClipboardCheck className="size-[22px]" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="line-clamp-2 text-[15px] font-semibold text-ink">{task.title}</p>
          {project && (
            <span className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-surface-2 px-2 py-0.5 text-[12.5px] text-ink-2">
              <Folder className="size-3.5" aria-hidden />
              {project}
            </span>
          )}
        </div>
      </div>
      <div className="flex min-w-0 items-center gap-2.5 md:border-l md:border-line md:pl-4">
        <Avatar name={assignee} size={36} />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-ink">{assignee}</p>
          <p className="text-[12.5px] text-ink-2">{tr("submitted", { when: relativeTime(item.submitted_at) })}</p>
        </div>
      </div>
      <div className="md:border-l md:border-line md:pl-4">
        <p className="text-[12.5px] text-ink-2">{tr("due")}</p>
        <p className="text-[14px] font-medium whitespace-nowrap text-ink">{formatDay(task.due_date)}</p>
        {task.is_overdue && <OverdueBadge />}
      </div>
      <div className="min-w-0 md:border-l md:border-line md:pl-4">
        {item.total ? (
          <>
            <p className="text-[14px] font-semibold text-ink">
              {tr("proofs", { done: item.done, total: item.total })}
            </p>
            <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface-2">
              <span className="q-bar block h-full origin-left rounded-full bg-success" style={{ width: `${ratio * 100}%` }} />
            </span>
            <p className="mt-1 text-[12.5px] text-ink-2">
              {tr("met", { count: item.done })}
            </p>
          </>
        ) : (
          <p className="text-[13px] text-ink-2">{tr("noProofs")}</p>
        )}
        {item.version > 1 && <span className="q-version mt-1 inline-block rounded-md bg-(--c-eff6ff) px-2 py-0.5 text-[12px] font-medium text-(--c-1e3a8a)">{tr("afterFix", { version: item.version })}</span>}
      </div>
      <div className="flex items-center gap-2 text-ink-2 md:border-l md:border-line md:pl-4" title={tr("criteriaHint")}>
        <ListChecks className="size-4" aria-hidden />
        <span className="text-[13px] leading-tight">
          <strong className="block text-[14px] font-semibold text-ink">{task.criteria.length}</strong>
          {tr("criteria", { count: task.criteria.length })}
        </span>
      </div>
      <Link
        href={`/${slug}/reviews/${task.id}`}
        className="q-cta inline-flex h-10 items-center justify-center rounded-button bg-brand px-5 text-[14.5px] font-medium text-white transition-[background-color,translate,scale,rotate] duration-150 hover:bg-(--c-1d4fd8) active:scale-[0.97]"
        aria-label={tr("reviewLabel", { title: task.title })}
      >
        {tr("review")}
      </Link>
    </li>
  );
}

function AlternativesCard({ items, byId, people, collapsible = false }: { items: PendingAlternative[]; byId: Map<string, Task>; people: People; collapsible?: boolean }) {
  const tr = useTranslations("reviews");
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(true);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const shown = items.filter((a) => !hidden.has(a.requirement_id));

  useGSAP(
    () => {
      if (!prefersReducedMotion()) gsap.from(root.current, { autoAlpha: 0, y: 14, duration: 0.4, delay: collapsible ? 0.75 : 0 });
    },
    { scope: root },
  );

  const toggle = () => {
    const body = root.current?.querySelector(".alt-body");
    gsap.to(root.current!.querySelector(".alt-chevron"), { rotate: open ? 180 : 0, duration: 0.25 });
    if (!body || prefersReducedMotion()) return setOpen((o) => !o);
    if (open) gsap.to(body, { height: 0, autoAlpha: 0, duration: 0.28, ease: "power2.in", onComplete: () => setOpen(false) });
    else {
      setOpen(true);
      requestAnimationFrame(() => gsap.fromTo(root.current!.querySelector(".alt-body"), { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: 0.3 }));
    }
  };

  // Décision prise : la ligne sort, puis les suivantes remontent (Flip).
  const remove = (id: string) => {
    const el = root.current?.querySelector(`[data-alt="${id}"]`);
    const hide = () => {
      const state = Flip.getState(root.current!.querySelectorAll(".alt-item"));
      setHidden((h) => new Set(h).add(id));
      requestAnimationFrame(() => Flip.from(state, { duration: 0.4, ease: "power3.inOut", targets: root.current!.querySelectorAll(".alt-item") }));
    };
    if (!el || prefersReducedMotion()) return setHidden((h) => new Set(h).add(id));
    gsap.to(el, { autoAlpha: 0, y: -8, scaleY: 0.96, duration: 0.25, ease: "power2.in", onComplete: hide });
  };

  if (!shown.length) return null;
  return (
    <section ref={root} className="overflow-hidden rounded-card border border-(--c-bfdbfe) bg-surface" aria-label={tr("tabs.alternatives")}>
      <div className="flex items-center justify-between bg-(--c-eff6ff) px-5 py-3.5">
        <h2 className="text-[17px] font-semibold text-ink">{tr("tabs.alternatives")}</h2>
        {collapsible && (
          <button type="button" onClick={toggle} aria-expanded={open} aria-label={tr(open ? "collapse" : "expand")} className="rounded p-1 text-brand hover:bg-white/60">
            <ChevronUp className="alt-chevron size-5" aria-hidden />
          </button>
        )}
      </div>
      {open && (
        <ul className="alt-body divide-y divide-line">
          {shown.map((a) => (
            <AlternativeItem key={a.requirement_id} item={a} task={byId.get(a.task_id)} people={people} onDone={() => remove(a.requirement_id)} />
          ))}
        </ul>
      )}
    </section>
  );
}

function AlternativeItem({ item: a, task, people, onDone }: { item: PendingAlternative; task?: Task; people: People; onDone: () => void }) {
  const tr = useTranslations("reviews");
  const tl = useTranslations("labels");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const toast = useToast();
  const decide = useDecideAlternative(orgId);
  const row = useRef<HTMLLIElement>(null);
  const [refusing, setRefusing] = useState(false);
  const [reason, setReason] = useState("");
  const [accepted, setAccepted] = useState(false);
  const who = people.name(a.proposed_by);

  useGSAP(
    () => {
      if (!refusing || prefersReducedMotion()) return;
      gsap.from(".alt-refuse", { height: 0, autoAlpha: 0, duration: 0.3 });
      gsap.from(".alt-refuse > *", { autoAlpha: 0, y: 5, duration: 0.22, stagger: 0.035, delay: 0.07 });
    },
    { scope: row, dependencies: [refusing] },
  );

  const send = (accept: boolean) =>
    decide.mutate(
      { task: a.task_id, requirement: a.requirement_id, accept, reason: accept ? undefined : reason.trim() },
      {
        onSuccess: () => {
          if (accept) setAccepted(true);
          toast(tr(accept ? "altAccepted" : "altRefused"));
          gsap.delayedCall(accept && !prefersReducedMotion() ? 0.35 : 0, onDone);
        },
        onError: (e) => toast(errorMessage(e), "error"),
      },
    );

  return (
    <li ref={row} data-alt={a.requirement_id} className={`alt-item px-5 py-4 transition-colors duration-200 ${accepted ? "bg-(--c-f0fdf4)" : ""}`}>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={who} size={44} />
        <div className="min-w-0 flex-1 border-line sm:border-l sm:pl-4">
          <p className="text-[15px] text-ink">
            {tr.rich("proposes", { name: who, label: a.original_label, b: (chunks) => <strong className="font-semibold">{chunks}</strong> })}
            {task && <span className="text-ink-2"> ({task.title})</span>}{tr("colon")}
          </p>
          <p className="text-[14.5px] text-ink-2">
            {tl(`kind.${a.kind}`)} — {a.label}
          </p>
          <p className="mt-1.5 text-[14.5px] text-ink-2">{tr("reason", { reason: a.justification })}</p>
        </div>
        {!refusing && (
          <div className="flex gap-2.5">
            <Button variant="secondary" onClick={() => setRefusing(true)} disabled={decide.isPending || accepted} className="active:scale-[0.97]">
              {tr("refuse")}
            </Button>
            <Button onClick={() => send(true)} loading={decide.isPending} disabled={accepted} className={`min-w-[104px] active:scale-[0.97] ${accepted ? "bg-success! opacity-100!" : ""}`}>
              {accepted && <Check className="size-4" aria-hidden />}
              {tr(accepted ? "accepted" : "accept")}
            </Button>
          </div>
        )}
      </div>
      {refusing && (
        <form className="alt-refuse mt-3 overflow-hidden sm:ml-[60px]" onSubmit={(e) => (e.preventDefault(), reason.trim() && send(false))}>
          <label htmlFor={`refuse-${a.requirement_id}`} className="block text-[13.5px] font-semibold text-ink">
            {tr("refuseReason")} <span className="text-danger-text">*</span>
          </label>
          <textarea
            id={`refuse-${a.requirement_id}`}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            maxLength={500}
            autoFocus
            className="mt-1.5 w-full resize-none rounded-input border border-line bg-surface px-3 py-2 text-[14px] text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setRefusing(false)} disabled={decide.isPending}>
              {tc("cancel")}
            </Button>
            <Button type="submit" variant="danger" loading={decide.isPending} disabled={!reason.trim()}>
              {tr("confirmRefuse")}
            </Button>
          </div>
        </form>
      )}
    </li>
  );
}

function DoneList({ items, byId, people }: { items: ReviewBoard["reviewed"]; byId: Map<string, Task>; people: People }) {
  const tl = useTranslations("labels");
  const td = useTranslations("detail");
  const { slug } = useWorkspace();
  const root = useRef<HTMLUListElement>(null);
  useGSAP(() => void (!prefersReducedMotion() && gsap.from(".d-row", { autoAlpha: 0, y: 8, duration: 0.3, stagger: 0.05 })), { scope: root });
  return (
    <ul ref={root} className="divide-y divide-line rounded-card border border-line bg-surface">
      {items.map((r) => {
        const t = byId.get(r.task_id)!;
        const ok = r.outcome === "validated";
        return (
          <li key={r.id} className="d-row flex items-start gap-3 px-4 py-3.5">
            {ok ? <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" aria-hidden /> : <MessageSquareWarning className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden />}
            <div className="min-w-0 flex-1">
              <Link href={`/${slug}/tasks/${t.id}`} className="text-[14.5px] font-semibold text-ink hover:text-brand">
                {t.title}
              </Link>
              <p className="text-[13px] text-ink-2">
                {tl(`outcome.${ok ? "validated" : "changes_requested"}`)} · v{r.version} · {people.name(t.assignee_id)} · {formatDateTime(r.created_at)}
              </p>
              {r.reason && <p className="mt-1 text-[13.5px] text-ink">{td("quoted", { text: r.reason })}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Empty({ title, detail, filtered, onRefresh }: { title: string; detail: string; filtered: boolean; onRefresh: () => void }) {
  const tr = useTranslations("reviews");
  const box = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline()
        .from(box.current, { autoAlpha: 0, y: 12, duration: 0.35 })
        .from(".e-icon", { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: "back.out(1.2)" }, 0.05)
        .from(".e-text", { autoAlpha: 0, y: 5, duration: 0.25, stagger: 0.05, ease: "power2.out" }, 0.1);
    },
    { scope: box },
  );
  return (
    <div ref={box} className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center">
      <span className="e-icon mx-auto grid size-12 place-items-center rounded-full bg-(--c-eff6ff) text-brand">
        <Inbox className="size-6" aria-hidden />
      </span>
      <p className="e-text mt-3 text-[16px] font-semibold text-ink">{filtered ? tr("empty.filteredTitle") : title}</p>
      <p className="e-text mt-1 text-[14px] text-ink-2">{filtered ? tr("empty.filteredDetail") : detail}</p>
      {!filtered && (
        <Button variant="secondary" className="e-text mt-4" onClick={onRefresh}>
          <RotateCw className="size-4" aria-hidden />
          {tr("refresh")}
        </Button>
      )}
    </div>
  );
}

function hours(h: number | null, tr: (key: string, values?: Record<string, number>) => string) {
  if (h === null) return "—";
  if (h < 1) return "< 1 h";
  return h < 48 ? tr("hours", { n: Math.round(h) }) : tr("days", { n: Math.round(h / 24) });
}

function Week({ week }: { week: ReviewBoard["week"] }) {
  const tr = useTranslations("reviews");
  const stats = [
    { label: tr("stats.validated"), value: <CountUp value={week.validated} />, icon: Check, tint: "bg-(--c-dcfce7) text-success" },
    { label: tr("stats.changes"), value: <CountUp value={week.changes_requested} />, icon: RotateCw, tint: "bg-(--c-fef3c7) text-warning" },
    { label: tr("stats.average"), value: hours(week.average_hours, tr), icon: Clock3, tint: "bg-(--c-dbeafe) text-brand" },
  ];
  return (
    <aside className="r-week h-fit rounded-card border border-line bg-surface p-4 xl:sticky xl:top-4">
      <h2 className="text-[19px] font-semibold text-ink">{tr("week")}</h2>
      <ul className="mt-3 space-y-3">
        {stats.map(({ label, value, icon: Icon, tint }) => (
          <li key={label} className="r-stat flex items-center gap-3.5 rounded-card border border-line p-3.5">
            <span className={`grid size-11 shrink-0 place-items-center rounded-full ${tint}`}>
              <Icon className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block text-[14px] text-ink-2">{label}</span>
              <span className="block text-[26px] leading-tight font-bold text-ink tabular-nums">{value}</span>
            </span>
          </li>
        ))}
      </ul>
    </aside>
  );
}

function ReviewsSkeleton() {
  const tr = useTranslations("reviews");
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_260px]" aria-busy="true" aria-label={tr("loading")}>
      <div>
        <span className="sl-shimmer block h-9 w-44 rounded" />
        <span className="sl-shimmer mt-2 block h-5 w-[60%] rounded" />
        <span className="sl-shimmer mt-6 block h-8 w-[55%] rounded" />
        <span className="sl-shimmer mt-4 block h-10 w-full rounded-input" />
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-4 rounded-card border border-line bg-surface p-3.5">
              <span className="sl-shimmer size-12 shrink-0 rounded-xl" />
              <span className="flex-1 space-y-2">
                <span className="sl-shimmer block h-4 w-[70%] rounded" />
                <span className="sl-shimmer block h-4 w-24 rounded" />
              </span>
              <span className="sl-shimmer size-9 rounded-full" />
              <span className="sl-shimmer hidden h-8 w-24 rounded md:block" />
              <span className="sl-shimmer hidden h-8 w-32 rounded md:block" />
              <span className="sl-shimmer h-10 w-20 rounded-button" />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-3 rounded-card border border-line bg-surface p-4">
        {[0, 1, 2].map((i) => (
          <span key={i} className="sl-shimmer block h-20 rounded-card" />
        ))}
      </div>
    </div>
  );
}
