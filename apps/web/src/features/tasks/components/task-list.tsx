"use client";

import { ArrowLeftRight, ChevronDown, ClipboardList, ExternalLink, Folder, MessageCircle, UserRoundCog, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { Dropdown } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { DUE_GROUPS, NEXT_STATUSES, STATUSES, dueGroup, useProjects, useUpdateTask, type Task, type TaskStatus } from "../queries";
import { DueDate, Person, PriorityBadge, ProofCount, StatusBadge, usePeople } from "./bits";
import { useMove } from "./use-move";
import { Link, useRouter } from "@/i18n/navigation";

const COLS = "grid grid-cols-[44px_minmax(220px,2.3fr)_minmax(130px,1.2fr)_minmax(130px,1.2fr)_118px_92px_116px_72px_96px] items-center";
const GROUP_TINT: Record<string, string> = {
  overdue: "bg-(--c-fffbeb) text-(--c-92400e)",
  today: "bg-(--c-eff6ff) text-ink",
  week: "bg-(--c-eff6ff) text-ink",
  later: "bg-(--c-f8fafc) text-ink",
};

export function TaskList({
  tasks,
  empty,
  onCreate,
  onReset,
}: {
  tasks: Task[];
  empty: { title: string; detail: string; reset: boolean };
  onCreate: () => void;
  onReset: () => void;
}) {
  const t = useTranslations("tasks");
  const tl = useTranslations("labels");
  const { orgId } = useWorkspace();
  const root = useRef<HTMLDivElement>(null);
  const seen = useRef<Set<string> | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const { move, dialog } = useMove(orgId);

  const groups = DUE_GROUPS.map((key) => ({ key, label: tl(`due.${key}`), tasks: tasks.filter((x) => dueGroup(x) === key) })).filter((g) => g.tasks.length > 0);
  const ids = tasks.map((t) => t.id).join();

  // Entrée : en-tête, groupes (cascade 70 ms), lignes (cascade 35 ms). Ensuite, seules les nouvelles lignes s'animent.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      if (seen.current === null) {
        seen.current = new Set(tasks.map((t) => t.id));
        if (reduce) return;
        gsap
          .timeline()
          .from(".e-head", { autoAlpha: 0, y: 6, duration: 0.22 }, 0.05)
          .from(".e-group", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.07, clearProps: "transform" }, 0.1)
          .from(".e-row", { autoAlpha: 0, y: 8, duration: 0.26, stagger: 0.035, clearProps: "transform" }, 0.16)
          .from(".e-row .badge, .e-row .avatar", { autoAlpha: 0, scale: 0.95, duration: 0.18, stagger: 0.008 }, 0.3);
        return;
      }
      const fresh = tasks.filter((t) => !seen.current!.has(t.id));
      fresh.forEach((t) => seen.current!.add(t.id));
      for (const t of fresh) {
        const row = root.current?.querySelector(`[data-task="${t.id}"]`);
        if (!row) continue;
        // Nouvelle tâche : elle glisse en place puis un halo vert confirme l'enregistrement.
        gsap.fromTo(row, { autoAlpha: 0, y: reduce ? 0 : 8 }, { autoAlpha: 1, y: 0, duration: 0.28, clearProps: "transform" });
        gsap.fromTo(row, { backgroundColor: "#ECFDF5" }, { backgroundColor: "rgba(255,255,255,0)", duration: 0.9, delay: 0.3, clearProps: "backgroundColor" });
      }
    },
    { scope: root, dependencies: [ids] },
  );
  const toggleGroup = ((key: string) => {
    const body = root.current?.querySelector<HTMLElement>(`[data-group-body="${key}"]`);
    const chevron = root.current?.querySelector(`[data-group-chevron="${key}"]`);
    const closing = !collapsed.has(key);
    const reduce = prefersReducedMotion();
    gsap.to(chevron ?? [], { rotate: closing ? -90 : 0, duration: reduce ? 0 : 0.2, ease: "power2.inOut" });
    if (!body) return;
    if (closing) {
      gsap.to(body, {
        height: 0,
        autoAlpha: 0,
        duration: reduce ? 0 : 0.22,
        ease: "power2.inOut",
        onComplete: () => setCollapsed((c) => new Set(c).add(key)),
      });
    } else {
      setCollapsed((c) => {
        const next = new Set(c);
        next.delete(key);
        return next;
      });
      gsap.fromTo(body, { height: 0, autoAlpha: 0 }, { height: "auto", autoAlpha: 1, duration: reduce ? 0 : 0.28, ease: "power3.out", clearProps: "height" });
    }
  });

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const allChecked = tasks.length > 0 && tasks.every((t) => selected.has(t.id));

  if (tasks.length === 0) return <EmptyState {...empty} onCreate={onCreate} onReset={onReset} />;

  return (
    <div ref={root} className="pb-24">
      <div role="table" aria-label={t("title")} className="overflow-x-auto rounded-card border border-line bg-surface shadow-card min-[1400px]:overflow-visible">
        <div className="min-w-[1080px]">
          <div role="row" className={`e-head ${COLS} h-11 border-b border-line text-[13px] font-semibold text-ink-2`}>
            <span role="columnheader" className="flex justify-center">
              <Check
                checked={allChecked}
                label={t("selectAll")}
                onChange={() => setSelected(allChecked ? new Set() : new Set(tasks.map((t) => t.id)))}
              />
            </span>
            {["task", "assignee", "assignedBy", "due", "priority", "status", "proofs", "comments"].map((h) => (
              <span key={h} role="columnheader" className="px-3">
                {t(`cols.${h}`)}
              </span>
            ))}
          </div>

          {groups.map((g) => (
            <div key={g.key} role="rowgroup" className="e-group border-b border-line last:border-0">
              <button
                type="button"
                onClick={() => toggleGroup(g.key)}
                aria-expanded={!collapsed.has(g.key)}
                className={`flex h-11 w-full items-center gap-2 px-4 text-left text-[15px] font-semibold transition-[filter] duration-150 hover:brightness-[0.98] ${GROUP_TINT[g.key]}`}
              >
                <ChevronDown data-group-chevron={g.key} className="size-4" aria-hidden />
                {g.label}
                <span className={`grid h-6 min-w-6 place-items-center rounded-full px-1.5 text-[12.5px] ${g.key === "overdue" ? "bg-(--c-fde68a)" : "bg-(--c-dbeafe) text-(--c-1d4ed8)"}`}>
                  <CountUp value={g.tasks.length} />
                </span>
              </button>
              <div data-group-body={g.key} className="overflow-hidden" hidden={collapsed.has(g.key)}>
                {g.tasks.map((t) => (
                  <Row key={t.id} task={t} selected={selected.has(t.id)} onToggle={() => toggle(t.id)} onMove={(s) => move(t, s)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <BulkBar tasks={tasks.filter((t) => selected.has(t.id))} onClear={() => setSelected(new Set())} />
      {dialog}
    </div>
  );
}

function Row({ task, selected, onToggle, onMove }: { task: Task; selected: boolean; onToggle: () => void; onMove: (s: TaskStatus) => void }) {
  const t = useTranslations("tasks");
  const tl = useTranslations("labels");
  const { orgId, slug } = useWorkspace();
  const router = useRouter();
  const people = usePeople(orgId);
  const projects = useProjects(orgId);
  const project = projects.data?.find((p) => p.id === task.project_id);
  const href = `/${slug}/tasks/${task.id}`;
  const next = NEXT_STATUSES[task.status];

  return (
    <div
      role="row"
      data-task={task.id}
      onClick={(e) => !(e.target as HTMLElement).closest("button,a,input,[role=listbox]") && router.push(href)}
      className={`e-row group relative ${COLS} min-h-[52px] cursor-pointer border-t border-line transition-colors duration-150 first:border-t-0 ${
        selected ? "bg-(--c-eff6ff) shadow-[inset_3px_0_0_#BFDBFE]" : "hover:bg-bg"
      }`}
    >
      <span role="cell" className="flex justify-center">
        <Check checked={selected} label={t("selectOne", { title: task.title })} onChange={onToggle} />
      </span>
      <span role="cell" className="min-w-0 px-3 py-2">
        <Link href={href} className="block truncate text-[14.5px] font-semibold text-ink transition-colors duration-150 group-hover:text-brand">
          {task.title}
        </Link>
        {project && (
          <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-ink-2">
            <Folder className="size-3.5" aria-hidden />
            <span className="truncate">{project.name}</span>
          </span>
        )}
      </span>
      <span role="cell" className="min-w-0 px-3 [&_.avatar]:group-hover:scale-[1.07]">
        <Person name={people.name(task.assignee_id)} />
      </span>
      <span role="cell" className="min-w-0 px-3">
        <Person name={people.name(task.assigned_by)} />
      </span>
      <span role="cell" className="px-3">
        <DueDate task={task} />
      </span>
      <span role="cell" className="px-3">
        <PriorityBadge priority={task.priority} />
      </span>
      <span role="cell" className="px-3">
        <StatusBadge status={task.status} />
      </span>
      <span role="cell" className="px-3 text-[13.5px] text-ink-2">
        <ProofCount orgId={orgId} taskId={task.id} />
      </span>
      <span role="cell" className="flex items-center gap-1.5 px-3 text-[13.5px] text-ink">
        <MessageCircle className="size-4 text-ink-2" aria-hidden />
        <CountUp value={task.comments_count} />
      </span>

      {/* Actions rapides : au survol, au clavier (focus) et au toucher. */}
      <div className="pointer-events-none absolute inset-y-0 right-2 flex translate-x-1.5 items-center gap-2 opacity-0 transition-[opacity,translate,scale,rotate] duration-150 ease-out group-focus-within:pointer-events-auto group-focus-within:translate-x-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100">
        <div className="flex items-center gap-2 rounded-button bg-gradient-to-l from-surface via-surface to-surface/0 py-1 pl-6">
          {next.length > 0 && (
            <Dropdown
              align="right"
              trigger={({ open, toggle }) => (
                <button
                  type="button"
                  onClick={toggle}
                  aria-expanded={open}
                  aria-haspopup="menu"
                  className="flex h-8 items-center gap-1.5 rounded-input border border-line bg-surface px-2.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-(--c-eff6ff) active:scale-[0.97]"
                >
                  {t("changeStatus")}
                  <ChevronDown className="menu-chevron size-3.5" aria-hidden />
                </button>
              )}
            >
              {(close) => (
                <ul role="menu" aria-label={t("newStatus")}>
                  {next.map((s) => (
                    <li key={s}>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          close();
                          onMove(s);
                        }}
                        className="flex w-full items-center gap-2 rounded-input px-2.5 py-2 text-left text-[13.5px] whitespace-nowrap text-ink transition-colors duration-150 hover:bg-(--c-eff6ff)"
                      >
                        <StatusBadge status={s} className="h-5 px-2 text-[11.5px]" />
                        {tl(`move.${s}`)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Dropdown>
          )}
          <Link
            href={href}
            className="flex h-8 items-center gap-1.5 rounded-input border border-line bg-surface px-2.5 text-[13px] font-medium text-brand transition-colors duration-150 hover:bg-(--c-eff6ff) active:scale-[0.97]"
          >
            <ExternalLink className="size-3.5" aria-hidden />
            {t("open")}
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Case à cocher qui rebondit légèrement au clic (180 ms, back.out). */
function Check({ checked, label, onChange }: { checked: boolean; label: string; onChange: () => void }) {
  const box = useRef<HTMLInputElement>(null);
  return (
    <input
      ref={box}
      type="checkbox"
      checked={checked}
      aria-label={label}
      onChange={() => {
        onChange();
        if (!prefersReducedMotion()) gsap.fromTo(box.current, { scale: 1 }, { scale: 1.18, duration: 0.09, yoyo: true, repeat: 1, ease: "back.out(1.3)" });
      }}
      className="size-[18px] cursor-pointer rounded border-line accent-brand"
    />
  );
}

/** Barre d'actions flottante : apparaît à la première sélection, disparaît à la dernière. */
function BulkBar({ tasks, onClear }: { tasks: Task[]; onClear: () => void }) {
  const t = useTranslations("tasks");
  const tl = useTranslations("labels");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const update = useUpdateTask(orgId);
  const { move, dialog } = useMove(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(false);
  const count = tasks.length;
  if (count > 0 && !shown) setShown(true);

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      if (count > 0) {
        gsap.fromTo(root.current, { autoAlpha: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: reduce ? 0.1 : 0.3, overwrite: true });
      } else if (shown) {
        gsap.to(root.current, { autoAlpha: 0, y: reduce ? 0 : 16, scale: 0.98, duration: 0.22, ease: "power2.in", overwrite: true, onComplete: () => setShown(false) });
      }
    },
    { dependencies: [count > 0], scope: root },
  );
  useGSAP(
    () => {
      if (count > 0 && !prefersReducedMotion()) gsap.fromTo(".bulk-count", { scale: 1 }, { scale: 1.1, duration: 0.09, yoyo: true, repeat: 1, ease: "back.out(1.3)" });
    },
    { dependencies: [count], scope: root },
  );

  if (!shown) return null;

  async function bulkStatus(status: TaskStatus) {
    setBusy(true);
    let done = 0;
    for (const x of tasks) if (await move(x, status, { quiet: true })) done += 1;
    setBusy(false);
    const failed = tasks.length - done;
    toast(failed === 0 ? t("bulk.updated", { count: done }) : t("bulk.partial", { done, failed }), failed ? "error" : "success");
    if (failed === 0) onClear();
  }

  async function bulkAssign(userId: string) {
    setBusy(true);
    const results = await Promise.allSettled(tasks.map((x) => update.mutateAsync({ id: x.id, patch: { assignee_id: userId } })));
    setBusy(false);
    const failed = results.filter((r) => r.status === "rejected").length;
    toast(failed === 0 ? t("bulk.reassigned", { count: tasks.length }) : t("bulk.reassignFailed", { failed }), failed ? "error" : "success");
    if (failed === 0) onClear();
  }

  const statuses = STATUSES.filter((s) => tasks.some((x) => NEXT_STATUSES[x.status].includes(s)));

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-30 flex justify-center px-4 lg:pl-[260px]">
      <div
        ref={root}
        role="toolbar"
        aria-label={t("bulk.label")}
        aria-busy={busy || undefined}
        className="pointer-events-auto flex items-center gap-2 rounded-[16px] bg-navy px-4 py-3 text-white shadow-[0_18px_40px_-14px_rgb(11_18_32/0.7)]"
      >
        <span className="px-2 text-[15px] font-semibold whitespace-nowrap">
          <span className="bulk-count inline-block tabular-nums">
            <CountUp value={count} />
          </span>{" "}
          {t("bulk.selected", { count })}
        </span>
        <span className="mx-1 h-6 w-px bg-white/20" aria-hidden />
        <Dropdown
          up
          trigger={({ open, toggle }) => (
            <BarButton onClick={toggle} aria-expanded={open} disabled={busy || statuses.length === 0}>
              <ArrowLeftRight className="size-4" aria-hidden />
              {t("changeStatus")}
              <ChevronDown className="menu-chevron size-4" aria-hidden />
            </BarButton>
          )}
        >
          {(close) => (
            <ul role="menu" aria-label={t("newStatus")}>
              {statuses.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      close();
                      bulkStatus(s);
                    }}
                    className="flex w-full items-center gap-2 rounded-input px-2.5 py-2 text-left text-[13.5px] whitespace-nowrap text-ink hover:bg-(--c-eff6ff)"
                  >
                    <StatusBadge status={s} className="h-5 px-2 text-[11.5px]" />
                    {tl(`move.${s}`)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Dropdown>
        <Dropdown
          up
          trigger={({ open, toggle }) => (
            <BarButton onClick={toggle} aria-expanded={open} disabled={busy}>
              <UserRoundCog className="size-4" aria-hidden />
              {t("bulk.reassign")}
            </BarButton>
          )}
        >
          {(close) => (
            <ul role="menu" aria-label={t("bulk.reassignTo")} className="max-h-64 overflow-auto">
              {people.members.map((m) => (
                <li key={m.user_id}>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      close();
                      bulkAssign(m.user_id);
                    }}
                    className="flex w-full items-center rounded-input px-2.5 py-2 text-left text-ink hover:bg-(--c-eff6ff)"
                  >
                    <Person name={m.full_name} size={22} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Dropdown>
        <BarButton
          onClick={() => {
            onClear();
            toast(t("bulk.cleared"), "info");
          }}
        >
          <X className="size-4" aria-hidden />
          {tc("cancel")}
        </BarButton>
      </div>
      {dialog}
    </div>
  );
}

function BarButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="flex h-10 items-center gap-2 rounded-button border border-white/25 px-3.5 text-[14px] font-medium whitespace-nowrap transition-[background-color,translate,scale,rotate] duration-150 hover:scale-[1.02] hover:bg-(--c-334155) active:scale-[0.97] disabled:opacity-55"
    />
  );
}

function EmptyState({ title, detail, reset, onCreate, onReset }: { title: string; detail: string; reset: boolean; onCreate: () => void; onReset: () => void }) {
  const t = useTranslations("tasks");
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline()
        .from(root.current, { autoAlpha: 0, y: 12, duration: 0.28 })
        .from(".empty-icon", { autoAlpha: 0, scale: 0.92, duration: 0.26 }, 0.05)
        .from(".empty-title", { autoAlpha: 0, y: 8, duration: 0.22 }, 0.1)
        .from(".empty-detail", { autoAlpha: 0, y: 6, duration: 0.22 }, 0.15)
        .from(".empty-cta", { autoAlpha: 0, scale: 0.97, duration: 0.24 }, 0.2);
    },
    { scope: root, dependencies: [title] },
  );
  return (
    <div ref={root} className="flex flex-col items-center rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center">
      <span className="empty-icon grid size-14 place-items-center rounded-2xl bg-(--c-eff6ff) text-brand">
        <ClipboardList className="size-7" aria-hidden />
      </span>
      <h2 className="empty-title mt-4 text-[18px] font-semibold text-ink">{title}</h2>
      {detail && <p className="empty-detail mt-1.5 max-w-[48ch] text-ink-2">{detail}</p>}
      <div className="empty-cta mt-5 flex gap-2">
        {reset ? (
          <Button variant="secondary" onClick={onReset}>
            {t("resetFilters")}
          </Button>
        ) : (
          <Button onClick={onCreate}>{t("new")}</Button>
        )}
      </div>
    </div>
  );
}
