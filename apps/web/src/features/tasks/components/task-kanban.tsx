"use client";

import { CalendarDays, Check, Download, Folder, Info, MessageCircle, MoreVertical, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { CountUp } from "@/components/motion/count-up";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Dropdown } from "@/components/ui/menu";
import { NEXT_STATUSES, formatDay, useProjects, type Task, type TaskStatus } from "../queries";
import { OverdueBadge, Person, PriorityBadge, ProofCount, StatusBadge, usePeople } from "./bits";
import { useMove } from "./use-move";
import { useRouter } from "@/i18n/navigation";

type Column = { status: TaskStatus; tint: string };
const COLUMNS: Column[] = [
  { status: "todo", tint: "text-ink" },
  { status: "in_progress", tint: "text-(--c-1d4ed8)" },
  { status: "blocked", tint: "text-ink" },
  { status: "submitted", tint: "text-(--c-6d28d9)" },
  { status: "validated", tint: "text-success-text" },
];
// « À corriger » se travaille dans « En cours » (badge dédié sur la carte).
const columnOf = (s: TaskStatus): TaskStatus => (s === "changes_requested" ? "in_progress" : s);

// Un glisser-déposer se termine par un « click » : on l'ignore pour ne pas ouvrir la tâche.
let suppressClick = false;

type Drag = { task: Task; clone: HTMLElement; dx: number; dy: number; origin: DOMRect; over: TaskStatus | null };

export function TaskKanban({ tasks, onCreate }: { tasks: Task[]; onCreate: (status: TaskStatus) => void }) {
  const t = useTranslations("tasks");
  const { orgId } = useWorkspace();
  const root = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [dragging, setDragging] = useState<{ id: string; over: TaskStatus | null; height: number } | null>(null);
  const { move, dialog } = useMove(orgId);
  const entered = useRef(false);

  // Entrée : colonnes en cascade (55 ms), puis cartes (45 ms) ; ensuite, seules les cartes déplacées réagissent.
  useGSAP(
    () => {
      if (entered.current || prefersReducedMotion()) return;
      entered.current = true;
      gsap
        .timeline()
        .from(".k-col", { autoAlpha: 0, y: 16, duration: 0.4, stagger: 0.055, clearProps: "transform" })
        .from(".k-head", { autoAlpha: 0, y: 5, duration: 0.25, stagger: 0.055, clearProps: "transform" }, 0.1)
        .from(".k-card", { autoAlpha: 0, y: 16, scale: 0.98, duration: 0.35, stagger: 0.045, clearProps: "transform" }, 0.18)
        .from(".k-card .badge, .k-card .avatar", { autoAlpha: 0, scale: 0.85, duration: 0.22, ease: "back.out(1.2)", stagger: 0.006 }, 0.35);
    },
    { scope: root, dependencies: [] },
  );

  // Carte tout juste créée : elle apparaît en place puis un halo vert confirme l'enregistrement (comme la liste).
  // Seules les tâches créées il y a moins de 15 s : un filtre qui révèle d'anciennes cartes ne déclenche rien.
  const seen = useRef<Set<string> | null>(null);
  const ids = tasks.map((t) => t.id).join();
  useGSAP(
    () => {
      if (seen.current === null) {
        seen.current = new Set(tasks.map((t) => t.id));
        return;
      }
      const reduce = prefersReducedMotion();
      for (const t of tasks) {
        if (seen.current.has(t.id)) continue;
        seen.current.add(t.id);
        const card = root.current?.querySelector(`[data-task="${t.id}"]`);
        if (!card || Date.now() - new Date(t.created_at).getTime() > 15_000) continue;
        gsap.fromTo(card, { autoAlpha: 0, y: reduce ? 0 : 12, scale: reduce ? 1 : 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.32, ease: "back.out(1.2)", clearProps: "transform" });
        gsap.fromTo(card, { boxShadow: "0 0 0 3px rgba(16,185,129,0.35)" }, { boxShadow: "0 0 0 0px rgba(16,185,129,0)", duration: 0.9, delay: 0.32, clearProps: "boxShadow" });
      }
    },
    { scope: root, dependencies: [ids] },
  );

  const columnAt = (x: number, y: number): TaskStatus | null => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-column]");
    return (el?.dataset.column as TaskStatus | undefined) ?? null;
  };

  const start = ((e: ReactPointerEvent<HTMLElement>, task: Task) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest("button,a,[role=menu]")) return;
    const card = e.currentTarget;
    const startX = e.clientX;
    const startY = e.clientY;
    let started = false;
    const reduce = prefersReducedMotion();

    const onMove = (ev: PointerEvent) => {
      if (!started) {
        if (Math.hypot(ev.clientX - startX, ev.clientY - startY) < 5) return;
        started = true;
        // Prise : une copie flottante suit le pointeur, la carte d'origine reste en filigrane.
        const rect = card.getBoundingClientRect();
        const clone = card.cloneNode(true) as HTMLElement;
        Object.assign(clone.style, { position: "fixed", left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, margin: "0", zIndex: "50", pointerEvents: "none" });
        clone.classList.add("k-floating");
        document.body.appendChild(clone);
        drag.current = { task, clone, dx: startX - rect.left, dy: startY - rect.top, origin: rect, over: null };
        setDragging({ id: task.id, over: null, height: rect.height });
        document.body.style.cursor = "grabbing";
        gsap.to(clone, {
          scale: reduce ? 1 : 1.025,
          rotate: reduce ? 0 : -1.5,
          boxShadow: "0 22px 44px -16px rgb(15 23 42 / 0.35)",
          borderColor: "#93C5FD",
          duration: 0.16,
        });
      }
      const d = drag.current;
      if (!d) return;
      gsap.set(d.clone, { x: ev.clientX - d.dx - d.origin.left, y: ev.clientY - d.dy - d.origin.top });
      if (!reduce) gsap.to(d.clone, { rotate: gsap.utils.clamp(-2, 2, ev.movementX * 0.4 - 1), duration: 0.15, overwrite: "auto" });
      const over = columnAt(ev.clientX, ev.clientY);
      if (over !== d.over) {
        d.over = over;
        setDragging((s) => (s ? { ...s, over } : s));
      }
    };

    const finish = (cancelled: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKey);
      document.body.style.cursor = "";
      const d = drag.current;
      drag.current = null;
      if (!d) return;
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
      const target = !cancelled && d.over && d.over !== columnOf(task.status) ? d.over : null;
      const slot = target ? root.current?.querySelector<HTMLElement>(`[data-column="${target}"] .k-slot`) : null;
      const to = slot?.getBoundingClientRect() ?? d.origin;
      // Dépôt : la carte rejoint l'emplacement en pointillés (ou revient à sa place si dépôt refusé / Échap).
      gsap.to(d.clone, {
        x: to.left - d.origin.left,
        y: to.top - d.origin.top,
        rotate: 0,
        scale: 1,
        boxShadow: "0 1px 2px rgb(15 23 42 / 0.06)",
        borderColor: "#E2E8F0",
        duration: reduce ? 0 : 0.28,
        ease: "power3.inOut",
        onComplete: () => {
          d.clone.remove();
          setDragging(null);
          if (target) void drop(task, target);
        },
      });
    };
    const onUp = () => finish(false);
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && finish(true);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKey);
  });

  const drop = (async (task: Task, target: TaskStatus) => {
    const ok = await move(task, target);
    const card = root.current?.querySelector(`[data-task="${task.id}"]`);
    if (!card || prefersReducedMotion()) return;
    if (ok) {
      // Confirmation : petite pulsation, puis la colonne cible reprend sa teinte normale.
      gsap.fromTo(card, { scale: 1 }, { scale: 1.035, duration: 0.13, yoyo: true, repeat: 1, ease: "back.out(1.3)" });
      if (target === "validated") gsap.from(card.querySelectorAll(".k-validated, .k-validated svg"), { autoAlpha: 0, scale: 0.6, x: 5, duration: 0.26, delay: 0.08, ease: "back.out(1.4)" });
      if (target === "blocked") gsap.from(card.querySelector(".k-blocker"), { autoAlpha: 0, height: 0, y: -4, duration: 0.25, delay: 0.1 });
    } else {
      gsap.fromTo(card, { borderColor: "#F59E0B" }, { borderColor: "#E2E8F0", duration: 0.6, clearProps: "borderColor" });
    }
  });

  return (
    <div ref={root} className="snap-x overflow-x-auto pb-4">
      {/* Cinq colonnes qui remplissent la largeur ; sous 196 px chacune, défilement horizontal aimanté. */}
      <div className="grid auto-cols-[minmax(196px,1fr)] grid-flow-col gap-3">
        {COLUMNS.map((col) => {
          const label = t(`columns.${col.status}`);
          const cards = tasks.filter((t) => columnOf(t.status) === col.status);
          const isOver = dragging?.over === col.status && columnOf(tasks.find((t) => t.id === dragging.id)?.status ?? "todo") !== col.status;
          return (
            <section
              key={col.status}
              data-column={col.status}
              aria-label={label}
              className={`k-col flex min-h-[420px] snap-start flex-col rounded-card border p-2.5 transition-[background-color,border-color] duration-200 ${
                isOver ? "border-brand bg-(--c-eff6ff)" : "border-line bg-surface-2/60"
              }`}
            >
              <header className="k-head mb-2.5 flex items-center gap-2 px-1.5 pt-1">
                <h2 className={`text-[16px] font-bold tracking-[-0.01em] ${col.tint}`}>{label}</h2>
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-(--c-e2e8f0) px-1.5 text-[12.5px] font-semibold text-ink">
                  <CountUp value={cards.length} />
                </span>
                <div className="flex-1" />
                <button
                  type="button"
                  onClick={(e) => {
                    if (!prefersReducedMotion()) gsap.fromTo(e.currentTarget.querySelector("svg"), { rotate: 0 }, { rotate: 90, duration: 0.18 });
                    onCreate(col.status);
                  }}
                  className="grid size-7 place-items-center rounded-md text-brand transition-[translate,scale,rotate,background-color] duration-150 hover:scale-[1.12] hover:bg-(--c-dbeafe)"
                  aria-label={t("newIn", { column: label })}
                >
                  <Plus className="size-[18px]" aria-hidden />
                </button>
              </header>

              <div className="flex flex-1 flex-col gap-2.5">
                {cards.map((t) => (
                  <Card key={t.id} task={t} ghost={dragging?.id === t.id} onPointerDown={(e) => start(e, t)} onMove={(s) => move(t, s)} />
                ))}
                {cards.length === 0 && !isOver && <p className="px-2 py-6 text-center text-[13px] text-ink-2">{t("noTask")}</p>}
                {isOver && <DropSlot height={dragging.height} />}
              </div>
            </section>
          );
        })}
      </div>
      {dialog}
    </div>
  );
}

/** Emplacement en pointillés « Déposer la tâche ici » : il s'ouvre en hauteur, le texte arrive ensuite. */
function DropSlot({ height }: { height: number }) {
  const t = useTranslations("tasks");
  const el = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    gsap.from(el.current, { height: 0, autoAlpha: 0, duration: 0.2 });
    gsap.from(".k-slot-text", { autoAlpha: 0, y: 4, duration: 0.2, delay: 0.08 });
  }, { scope: el });
  return (
    <div
      ref={el}
      style={{ height }}
      className="k-slot flex flex-col items-center justify-end gap-1.5 rounded-card border-2 border-dashed border-brand bg-(--c-eff6ff) pb-5 text-brand"
    >
      <span className="k-slot-text flex flex-col items-center gap-1.5 text-[14px] font-medium">
        <Download className="size-5" aria-hidden />
        {t("dropHere")}
      </span>
    </div>
  );
}

function Card({ task, ghost, onPointerDown, onMove }: { task: Task; ghost: boolean; onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void; onMove: (s: TaskStatus) => void }) {
  const t = useTranslations("tasks");
  const tl = useTranslations("labels");
  const { orgId, slug } = useWorkspace();
  const router = useRouter();
  const people = usePeople(orgId);
  const projects = useProjects(orgId);
  const project = projects.data?.find((p) => p.id === task.project_id);
  const next = NEXT_STATUSES[task.status];
  const blocker = task.open_blocker;
  const validator = people.name(task.validated_by).split(" ");

  return (
    <article
      data-task={task.id}
      onPointerDown={onPointerDown}
      onClick={(e) => !suppressClick && !(e.target as HTMLElement).closest("button,a,[role=menu]") && router.push(`/${slug}/tasks/${task.id}`)}
      className={`k-card group cursor-grab touch-none rounded-card border border-line bg-surface p-3.5 shadow-card transition-[translate,scale,rotate,box-shadow,border-color,opacity] duration-200 select-none hover:-translate-y-0.5 hover:border-(--c-cbd5e1) hover:shadow-[0_8px_20px_-10px_rgb(15_23_42/0.25)] active:cursor-grabbing ${
        ghost ? "opacity-35" : ""
      } ${blocker ? "hover:bg-(--c-fffdf7)" : ""}`}
    >
      <div className="flex items-start gap-2">
        <h3 className="flex-1 text-[14.5px] leading-snug font-semibold text-ink">{task.title}</h3>
        {next.length > 0 && (
          <Dropdown
            align="right"
            trigger={({ open, toggle }) => (
              <button
                type="button"
                onClick={toggle}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-label={t("actionsFor", { title: task.title })}
                className="-mt-0.5 -mr-1.5 rounded-md p-1 text-ink-2 transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
              >
                <MoreVertical className="size-4" aria-hidden />
              </button>
            )}
          >
            {(close) => (
              <ul role="menu" aria-label={t("changeStatus")}>
                {next.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        close();
                        onMove(s);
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
        )}
      </div>
      {project && (
        <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-ink-2 transition-colors duration-150 group-hover:text-(--c-3b82f6)">
          <Folder className="size-3.5" aria-hidden />
          {project.name}
        </p>
      )}
      <div className="mt-3 [&_.avatar]:transition-[translate,scale,rotate] [&_.avatar]:hover:scale-[1.08]">
        <Person name={people.name(task.assignee_id)} size={24} />
      </div>
      {task.status === "validated" && (
        <p className="k-validated mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-(--c-dcfce7) px-2 py-1 text-[12.5px] font-medium text-success-text">
          <Check className="size-3.5" aria-hidden />
          {t("validatedBy", { name: `${validator[0]}${validator[1]?.[0] ? ` ${validator[1][0]}.` : ""}` })}
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <span className="flex items-center gap-1.5 text-[13px] text-ink">
          <CalendarDays className="size-4 text-ink-2" aria-hidden />
          {formatDay(task.due_date)}
        </span>
        <div className="flex-1" />
        {task.is_overdue && <OverdueBadge />}
        {task.status === "changes_requested" && <StatusBadge status="changes_requested" />}
        <PriorityBadge priority={task.priority} />
      </div>
      {blocker && (
        <div className="k-blocker mt-2.5 flex gap-2 overflow-hidden rounded-input bg-(--c-fffbeb) p-2.5 text-[12.5px]">
          <Info className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
          <div className="min-w-0">
            <p className="font-medium text-warning-text">{t("blockedReason", { reason: blocker.reason })}</p>
            <p className="mt-0.5 text-ink-2">{t("raisedBy", { name: people.name(blocker.raised_by) })}</p>
          </div>
        </div>
      )}
      <div className="mt-3 flex items-center gap-4 text-[13px] text-ink-2">
        <ProofCount orgId={orgId} taskId={task.id} />
        <span className="flex items-center gap-1.5">
          <MessageCircle className="size-4" aria-hidden />
          <CountUp value={task.comments_count} />
        </span>
      </div>
    </article>
  );
}
