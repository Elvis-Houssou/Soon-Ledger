"use client";

import { AlertCircle, CalendarDays, ChevronDown, FileText, Folder, GripVertical, LayoutGrid, Paperclip, Plus, Settings, Target, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { ProofGroupsEditor, draftProblem, toProofsIn, type DraftGroup } from "@/features/proofs/components/proof-groups-editor";
import { useSetProofs } from "@/features/proofs/queries";
import { PRIORITIES, useCreateTask, useCreateWorkArea, useProjects, useWorkAreas, type Priority } from "../queries";
import { Avatar, usePeople } from "./bits";
import { useReasonPrompt } from "./reason-dialog";

type Criterion = { key: number; text: string };
type Errors = Partial<Record<"title" | "assignee" | "due", string>>;
const NEW_AREA = "__new__";

export function CreateTaskPanel({ onClose }: { onClose: () => void }) {
  const t = useTranslations("create");
  const tc = useTranslations("common");
  const tAll = useTranslations();
  const { orgId, me, membership } = useWorkspace();
  const people = usePeople(orgId);
  const projects = useProjects(orgId);
  const areas = useWorkAreas(orgId);
  const create = useCreateTask(orgId);
  const createArea = useCreateWorkArea(orgId);
  const setProofs = useSetProofs(orgId);
  const toast = useToast();
  const areaPrompt = useReasonPrompt();
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(typeof document !== "undefined" ? document.activeElement : null);
  const nextKey = useRef(1);

  const [title, setTitle] = useState("");
  const [assignee, setAssignee] = useState<string | null>(null);
  const [due, setDue] = useState("");
  const [priority, setPriority] = useState<Priority>("normal");
  const [project, setProject] = useState<string>("none");
  const [area, setArea] = useState<string>("none");
  const [criteria, setCriteria] = useState<Criterion[]>([{ key: 0, text: "" }]);
  const [proofGroups, setProofGroups] = useState<DraftGroup[]>([]);
  const [proofError, setProofError] = useState<string | null>(null);
  const [advanced, setAdvanced] = useState(false);
  const [description, setDescription] = useState("");
  const [reviewer, setReviewer] = useState<string>("none");
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const canManage = membership.roles.some((r) => r === "admin" || r === "decider" || r === "manager");

  const dirty = !!(title || assignee || due || description || criteria.some((c) => c.text) || proofGroups.length > 0 || project !== "none" || area !== "none");

  // Ouverture : fond assombri et flouté, panneau qui glisse depuis la droite, puis en-tête, formulaire, pied.
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      if (reduce) {
        gsap.from(".p-panel, .p-scrim", { autoAlpha: 0, duration: 0.1 });
      } else {
        gsap
          .timeline()
          .fromTo(".p-scrim", { backgroundColor: "rgba(11,18,32,0)", backdropFilter: "blur(0px) saturate(1)" }, { backgroundColor: "rgba(11,18,32,0.38)", backdropFilter: "blur(3px) saturate(0.82)", duration: 0.4, ease: "power2.out" }, 0)
          .from(".p-panel", { xPercent: 100, autoAlpha: 0, duration: 0.45 }, 0)
          .from(".p-icon", { scale: 0.85, autoAlpha: 0, duration: 0.3, ease: "back.out(1.4)" }, 0.12)
          .from(".p-title", { y: 8, autoAlpha: 0, duration: 0.3 }, 0.14)
          .from(".p-sub", { y: 6, autoAlpha: 0, duration: 0.25 }, 0.19)
          .from(".p-close", { scale: 0.85, autoAlpha: 0, duration: 0.25 }, 0.2)
          .from(".p-field", { y: 12, autoAlpha: 0, duration: 0.35, stagger: 0.04, clearProps: "transform" }, 0.22)
          .from(".p-crit", { y: 8, autoAlpha: 0, duration: 0.25, stagger: 0.045, clearProps: "transform" }, 0.42)
          .from(".p-proof-icon", { scale: 0.85, autoAlpha: 0, duration: 0.22, ease: "back.out(1.2)" }, 0.5)
          .from(".p-foot", { y: 12, autoAlpha: 0, duration: 0.3 }, 0.3);
      }
      // Le panneau part invisible (autoAlpha) : le focus attend qu'il soit affiché.
      gsap.delayedCall(0.06, () => root.current?.querySelector<HTMLInputElement>("#task-title")?.focus());
    },
    { scope: root },
  );

  const close = (() => {
    const reduce = prefersReducedMotion();
    gsap
      .timeline({
        onComplete: () => {
          onClose();
          (opener.current as HTMLElement | null)?.focus?.();
        },
      })
      .to(".p-body", { autoAlpha: 0, x: reduce ? 0 : 12, duration: reduce ? 0 : 0.18, ease: "power2.in" }, 0)
      .to(".p-panel", { xPercent: reduce ? 0 : 100, autoAlpha: 0, duration: reduce ? 0.1 : 0.35, ease: "power3.in" }, 0.03)
      .to(".p-scrim", { backgroundColor: "rgba(11,18,32,0)", backdropFilter: "blur(0px) saturate(1)", duration: reduce ? 0.1 : 0.3, ease: "power2.in" }, 0.03);
  });
  const requestClose = () => (dirty ? setConfirming(true) : close());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming && !areaPrompt.dialog && !(e.target as HTMLElement).closest("[aria-expanded=true]")) requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // --- Critères : ajout, suppression, réordonnancement (FLIP) ---------------------------------
  const flipCriteria = (update: () => void) => {
    const state = Flip.getState(root.current?.querySelectorAll(".p-crit") ?? []);
    update();
    requestAnimationFrame(() => Flip.from(state, { duration: prefersReducedMotion() ? 0 : 0.3, ease: "power3.out", targets: root.current?.querySelectorAll(".p-crit") }));
  };
  const addCriterion = (() => {
    const key = nextKey.current++;
    setCriteria((c) => [...c, { key, text: "" }]);
    requestAnimationFrame(() => {
      const row = root.current?.querySelector<HTMLElement>(`[data-crit="${key}"]`);
      row?.querySelector("input")?.focus();
      if (row && !prefersReducedMotion()) gsap.from(row, { autoAlpha: 0, y: 10, height: 0, duration: 0.3, clearProps: "height" });
    });
  });
  const removeCriterion = ((key: number) => {
    const row = root.current?.querySelector(`[data-crit="${key}"]`);
    if (!row || prefersReducedMotion()) return setCriteria((c) => c.filter((x) => x.key !== key));
    gsap.to(row, { autoAlpha: 0, x: 12, height: 0, marginBottom: 0, duration: 0.25, ease: "power2.in", onComplete: () => flipCriteria(() => setCriteria((c) => c.filter((x) => x.key !== key))) });
  });
  const startReorder = ((e: ReactPointerEvent, key: number) => {
    const row = (e.currentTarget as HTMLElement).closest<HTMLElement>(".p-crit");
    if (!row) return;
    e.preventDefault();
    gsap.to(row, { scale: 1.02, boxShadow: "0 8px 20px rgba(15,23,42,0.12)", zIndex: 10, duration: 0.18 });
    const onMove = (ev: PointerEvent) => {
      const rows = [...(root.current?.querySelectorAll<HTMLElement>(".p-crit") ?? [])];
      const from = rows.findIndex((r) => r.dataset.crit === String(key));
      const to = rows.findIndex((r) => {
        const b = r.getBoundingClientRect();
        return ev.clientY >= b.top && ev.clientY <= b.bottom;
      });
      if (to < 0 || to === from) return;
      flipCriteria(() =>
        setCriteria((c) => {
          const next = [...c];
          const [moved] = next.splice(from, 1);
          next.splice(to, 0, moved);
          return next;
        }),
      );
    };
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      const current = root.current?.querySelector(`[data-crit="${key}"]`);
      gsap.to(current ?? [], { scale: 1, boxShadow: "0 0 0 rgba(0,0,0,0)", zIndex: 1, duration: 0.22, clearProps: "zIndex,boxShadow" });
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  });

  // --- Options avancées ---------------------------------------------------------------------
  const toggleAdvanced = (() => {
    const reduce = prefersReducedMotion();
    gsap.to(".p-adv-chevron", { rotate: advanced ? 0 : 180, duration: reduce ? 0 : 0.25, ease: "power2.inOut" });
    if (advanced) {
      gsap.to(".p-adv", { height: 0, autoAlpha: 0, y: -4, duration: reduce ? 0 : 0.25, ease: "power2.in", onComplete: () => setAdvanced(false) });
    } else {
      setAdvanced(true);
      requestAnimationFrame(() => {
        if (reduce) return;
        gsap.fromTo(".p-adv", { height: 0, autoAlpha: 0, y: -6 }, { height: "auto", autoAlpha: 1, y: 0, duration: 0.35, clearProps: "height" });
        gsap.from(".p-adv > *", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.06, delay: 0.06 });
      });
    }
  });

  // --- Envoi --------------------------------------------------------------------------------
  const submit = (async () => {
    const found: Errors = {};
    if (!title.trim()) found.title = t("errTitle");
    if (!assignee) found.assignee = t("errAssignee");
    if (!due) found.due = t("errDue");
    const proofProblem = draftProblem(proofGroups, tAll);
    setErrors(found);
    setProofError(proofProblem);
    setApiError(null);
    if (Object.keys(found).length || proofProblem) {
      if (!prefersReducedMotion()) gsap.fromTo(".p-submit", { x: 0 }, { keyframes: { x: [0, -3, 3, 0] }, duration: 0.25, ease: "power1.inOut" });
      root.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    let created;
    try {
      created = await create.mutateAsync({
        title: title.trim(),
        assignee_id: assignee!,
        due_date: due,
        priority,
        project_id: project === "none" ? null : project,
        work_area_id: area === "none" ? null : area,
        criteria: criteria.map((c) => c.text.trim()).filter(Boolean),
        description,
        reviewer_id: reviewer === "none" ? null : reviewer,
      });
    } catch (error) {
      setApiError(errorMessage(error));
      requestAnimationFrame(() => !prefersReducedMotion() && gsap.from(".p-api-error", { autoAlpha: 0, y: -6, height: 0, duration: 0.25 }));
      return;
    }
    const body = toProofsIn(proofGroups);
    if (body.groups.length) {
      try {
        await setProofs.mutateAsync({ task: created.id, body });
      } catch (error) {
        // La tâche existe déjà : on ferme pour éviter un doublon, les preuves se complètent depuis le détail.
        toast(t("proofsFailed", { error: errorMessage(error) }), "error");
        return close();
      }
    }
    toast(t("created"));
    close();
  });

  const memberOptions = people.members.map((m) => ({ value: m.user_id, label: m.user_id === me.user_id ? t("me", { name: m.full_name }) : m.full_name, icon: <Avatar name={m.full_name} size={22} /> }));
  const areaOptions = [
    { value: "none", label: t("noArea") },
    ...(areas.data ?? []).map((a) => ({ value: a.id, label: a.name })),
    ...(canManage ? [{ value: NEW_AREA, label: t("newAreaOption"), icon: <Plus className="size-4 text-brand" aria-hidden /> }] : []),
  ];

  return (
    <div ref={root} className="fixed inset-0 z-50">
      <div className="p-scrim absolute inset-0" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            void submit();
          }
        }}
        className="p-panel absolute inset-y-0 right-0 flex w-full max-w-[560px] flex-col border-l border-line bg-surface shadow-[-12px_0_40px_rgba(11,18,32,0.12)] sm:rounded-l-[18px]"
      >
        <header className="flex items-start gap-3 px-6 pt-5 pb-4">
          <span className="p-icon grid size-11 place-items-center rounded-xl bg-(--c-eff6ff) text-brand">
            <FileText className="size-[22px]" aria-hidden />
          </span>
          <div className="flex-1">
            <h2 id="panel-title" className="p-title text-[22px] font-bold tracking-[-0.01em] text-ink">
              {t("title")}
            </h2>
            <p className="p-sub text-[14px] text-ink-2">{t("byYou", { name: me.full_name })}</p>
          </div>
          <button type="button" onClick={requestClose} className="p-close rounded-button border border-line p-2 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink" aria-label={tc("close")}>
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="p-body flex-1 space-y-4 overflow-y-auto px-6 pb-6">
          {apiError && (
            <div role="alert" className="p-api-error flex items-start gap-2 overflow-hidden rounded-input border border-(--c-fde68a) bg-(--c-fffbeb) p-3 text-[13.5px] text-warning-text">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {apiError}
            </div>
          )}

          <div className="p-field">
            <Label htmlFor="task-title" required>
              {t("fieldTitle")}
            </Label>
            <input
              id="task-title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrors((er) => ({ ...er, title: undefined }));
              }}
              maxLength={200}
              aria-invalid={errors.title ? true : undefined}
              className={inputClass(!!errors.title)}
              placeholder={t("titlePlaceholder")}
            />
            <FieldError message={errors.title} />
          </div>

          <div className="p-field grid gap-4 sm:grid-cols-[1.2fr_1fr]">
            <div>
              <Label required>{t("assignee")}</Label>
              <SelectMenu label={t("assignee")} value={assignee} options={memberOptions} onChange={(v) => {
                  setAssignee(v);
                  setErrors((er) => ({ ...er, assignee: undefined }));
                }} placeholder={t("pickPerson")} buttonClassName={errors.assignee ? "border-danger!" : ""} />
              <FieldError message={errors.assignee} />
            </div>
            <div>
              <Label htmlFor="task-due" required>
                {t("due")}
              </Label>
              <div className="relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2" aria-hidden />
                <input id="task-due" type="date" value={due} onChange={(e) => {
                  setDue(e.target.value);
                  setErrors((er) => ({ ...er, due: undefined }));
                }} aria-invalid={errors.due ? true : undefined} className={`${inputClass(!!errors.due)} pl-9`} />
              </div>
              <FieldError message={errors.due} />
            </div>
          </div>

          <div className="p-field">
            <Label required>{t("priority")}</Label>
            <PrioritySegment value={priority} onChange={setPriority} />
          </div>

          <div className="p-field grid gap-4 sm:grid-cols-2">
            <div>
              <Label>{t("project")}</Label>
              <SelectMenu
                label={t("project")}
                value={project}
                icon={<Folder className="size-4 text-ink-2" aria-hidden />}
                options={[{ value: "none", label: t("noProject") }, ...(projects.data ?? []).map((p) => ({ value: p.id, label: p.name }))]}
                onChange={setProject}
              />
            </div>
            <div>
              <Label>{t("area")}</Label>
              <SelectMenu
                label={t("area")}
                value={area}
                icon={<LayoutGrid className="size-4 text-ink-2" aria-hidden />}
                options={areaOptions}
                onChange={async (v) => {
                  if (v !== NEW_AREA) return setArea(v);
                  const name = await areaPrompt.ask({ title: t("newArea.title"), label: t("newArea.label"), cta: t("newArea.cta") });
                  if (!name) return;
                  try {
                    setArea((await createArea.mutateAsync(name)).id);
                  } catch (error) {
                    toast(errorMessage(error), "error");
                  }
                }}
              />
            </div>
          </div>

          <section className="p-field border-t border-line pt-4" aria-labelledby="crit-title">
            <h3 id="crit-title" className="flex items-center gap-2 text-[16px] font-semibold text-ink">
              <Target className="size-5 text-ink-2" aria-hidden />
              {t("criteria")}
            </h3>
            <ol className="mt-3 space-y-2">
              {criteria.map((c, i) => (
                <li key={c.key} data-crit={c.key} className="p-crit group relative flex items-center gap-2 rounded-input bg-surface">
                  <button
                    type="button"
                    onPointerDown={(e) => startReorder(e, c.key)}
                    className="cursor-grab touch-none rounded p-1 text-ink-3 opacity-50 transition-[opacity,translate,scale,rotate,color] duration-150 group-hover:scale-[1.08] group-hover:opacity-100 active:cursor-grabbing active:text-brand"
                    aria-label={t("moveCriterion", { n: i + 1 })}
                  >
                    <GripVertical className="size-4" aria-hidden />
                  </button>
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--c-eff6ff) text-[12.5px] font-semibold text-(--c-1d4ed8)">{i + 1}</span>
                  <input
                    value={c.text}
                    onChange={(e) => setCriteria((all) => all.map((x) => (x.key === c.key ? { ...x, text: e.target.value } : x)))}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        addCriterion();
                      }
                    }}
                    placeholder={t("criterionPlaceholder")}
                    aria-label={t("criterion", { n: i + 1 })}
                    className={`${inputClass(false)} h-9`}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      if (!prefersReducedMotion()) gsap.fromTo(e.currentTarget, { scale: 1 }, { scale: 0.88, duration: 0.08, yoyo: true, repeat: 1 });
                      removeCriterion(c.key);
                    }}
                    className="rounded p-1.5 text-ink-3 opacity-60 transition-[opacity,color] duration-150 group-hover:opacity-100 hover:text-ink"
                    aria-label={t("removeCriterion", { n: i + 1 })}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" onClick={addCriterion} className="mt-2 inline-flex items-center gap-1.5 rounded px-1 py-1 text-[14px] font-medium text-brand transition-[translate,scale,rotate] duration-150 hover:text-(--c-1d4ed8) active:scale-[0.98]">
              <Plus className="size-4" aria-hidden />
              {t("addCriterion")}
            </button>
          </section>

          <section className="p-field border-t border-line pt-4" aria-labelledby="proof-title">
            <h3 id="proof-title" className="flex items-center gap-2 text-[16px] font-semibold text-ink">
              <Paperclip className="p-proof-icon size-5 text-ink-2" aria-hidden />
              {t("proofs")}
            </h3>
            <ProofGroupsEditor groups={proofGroups} onChange={(v) => {
              setProofGroups(v);
              setProofError(null);
            }} error={proofError} />
          </section>

          <section className="p-field overflow-hidden rounded-card border border-line">
            <button type="button" onClick={toggleAdvanced} aria-expanded={advanced} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[15px] transition-colors duration-150 hover:bg-surface-2">
              <Settings className="size-[18px] text-ink-2" aria-hidden />
              <span className="font-semibold text-ink">{t("advanced")}</span>
              <span className="text-ink-2">{t("advancedHint")}</span>
              <span className="flex-1" />
              <ChevronDown className="p-adv-chevron size-4 text-ink-2" aria-hidden />
            </button>
            {advanced && (
              <div className="p-adv space-y-4 border-t border-line px-4 py-4">
                <div>
                  <Label htmlFor="task-desc">{t("description")}</Label>
                  <textarea id="task-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={10000} className={`${inputClass(false)} h-auto resize-y py-2`} />
                </div>
                <div>
                  <Label>{t("reviewer")}</Label>
                  <SelectMenu
                    label={t("reviewer")}
                    value={reviewer}
                    up
                    options={[{ value: "none", label: t("defaultReviewer") }, ...memberOptions.filter((m) => m.value !== assignee)]}
                    onChange={setReviewer}
                  />
                </div>
              </div>
            )}
          </section>
        </div>

        <footer className="p-foot flex items-center justify-between gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={requestClose} disabled={create.isPending || setProofs.isPending} className="h-11 px-6 active:scale-[0.98]">
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={create.isPending || setProofs.isPending} className="p-submit h-11 min-w-[210px] px-6 hover:-translate-y-px active:scale-[0.98]">
            {create.isPending ? t("creating") : t("submit")}
            {!create.isPending && <kbd className="rounded-md border border-white/40 px-1.5 py-0.5 text-[12px] font-medium">{t("shortcut")}</kbd>}
          </Button>
        </footer>
      </form>

      {confirming && <DiscardDialog onKeep={() => setConfirming(false)} onDiscard={() => { setConfirming(false); close(); }} />}
      {areaPrompt.dialog}
    </div>
  );
}

function PrioritySegment({ value, onChange }: { value: Priority; onChange: (p: Priority) => void }) {
  const tc = useTranslations("create");
  const tl = useTranslations("labels");
  const box = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  useGSAP(
    () => {
      const target = box.current?.querySelector<HTMLElement>(`[data-p="${value}"]`);
      if (!target) return;
      const instant = !placed.current || prefersReducedMotion();
      placed.current = true;
      gsap.to(".prio-pill", { x: target.offsetLeft, width: target.offsetWidth, duration: instant ? 0 : 0.28, ease: "power3.out" });
    },
    { scope: box, dependencies: [value] },
  );
  return (
    <div ref={box} role="radiogroup" aria-label={tc("priority")} className="relative grid grid-cols-3 rounded-input border border-line bg-surface p-0.5">
      <span aria-hidden className="prio-pill absolute top-0.5 bottom-0.5 left-0 rounded-[7px] bg-brand" />
      {PRIORITIES.map((p) => (
        <button
          key={p}
          type="button"
          role="radio"
          data-p={p}
          aria-checked={p === value}
          onClick={(e) => {
            if (p === value && !prefersReducedMotion()) gsap.fromTo(e.currentTarget, { scale: 1 }, { scale: 1.02, duration: 0.09, yoyo: true, repeat: 1 });
            onChange(p);
          }}
          className={`relative z-10 h-9 rounded-[7px] text-[14px] transition-colors duration-200 ${p === value ? "font-semibold text-white" : "text-(--c-334155) hover:bg-surface-2"}`}
        >
          {tl(`priority.${p}`)}
        </button>
      ))}
    </div>
  );
}

export function DiscardDialog({ onKeep, onDiscard, title }: { onKeep: () => void; onDiscard: () => void; title?: string }) {
  const t = useTranslations("create.discard");
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.delayedCall(0.05, () => root.current?.querySelector<HTMLButtonElement>(".d-keep")?.focus());
      if (prefersReducedMotion()) return;
      gsap.from(".d-scrim", { autoAlpha: 0, duration: 0.2 });
      gsap.from(".d-box", { autoAlpha: 0, y: 8, scale: 0.98, duration: 0.25 });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="fixed inset-0 z-[56] grid place-items-center p-4" onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), onKeep())}>
      <div className="d-scrim absolute inset-0 bg-[rgb(11_18_32/0.3)]" onClick={onKeep} aria-hidden />
      <div role="alertdialog" aria-modal="true" aria-labelledby="discard-title" className="d-box relative w-full max-w-[420px] rounded-card border border-line bg-surface p-5 shadow-xl">
        <h2 id="discard-title" className="text-[17px] font-semibold text-ink">
          {title ?? t("title")}
        </h2>
        <p className="mt-1.5 text-[14px] text-ink-2">{t("body")}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onDiscard}>
            {t("discard")}
          </Button>
          <Button className="d-keep" onClick={onKeep}>
            {t("keep")}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function Label({ children, htmlFor, required }: { children: React.ReactNode; htmlFor?: string; required?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13.5px] font-semibold text-ink">
      {children}
      {required && <span className="ml-0.5 text-danger-text" aria-hidden> *</span>}
    </label>
  );
}

export function FieldError({ message }: { message?: string }) {
  const el = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    if (message && !prefersReducedMotion()) gsap.from(el.current, { autoAlpha: 0, y: -4, height: 0, duration: 0.22 });
  }, { dependencies: [message] });
  if (!message) return null;
  return (
    <p ref={el} role="alert" className="mt-1.5 text-[13px] text-danger-text">
      {message}
    </p>
  );
}

export function inputClass(invalid: boolean) {
  return `h-10 w-full rounded-input border bg-surface px-3 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] ${
    invalid ? "border-danger shadow-[0_0_0_3px_rgb(239_68_68/0.1)]" : "border-line"
  }`;
}
