"use client";

import { CheckSquare, ChevronDown, File, Layers, Link2, Plus, Trash2, Type } from "lucide-react";
import { useRef, type Dispatch, type SetStateAction } from "react";
import { Flip, gsap, prefersReducedMotion } from "@/components/motion/gsap";
import { Dropdown, SelectMenu } from "@/components/ui/menu";
import { KIND_LABELS, KINDS, type ProofKind, type ProofsIn } from "../queries";

export type Mode = "all" | "any" | "optional";
export type DraftRequirement = { key: number; kind: ProofKind; label: string; items: string };
export type DraftGroup = { key: number; mode: Mode; requirements: DraftRequirement[] };

export const KIND_ICONS: Record<ProofKind, typeof Link2> = { link: Link2, file: File, text: Type, checklist: CheckSquare };
const MODE_LABELS: Record<Mode, string> = { all: "Toutes requises", any: "Au moins une", optional: "Facultative" };
// Teinte par règle : bleu (ET), violet (OU), gris (facultative).
const MODE_TINT: Record<Mode, string> = { all: "#EFF6FF", any: "#F5F3FF", optional: "#F8FAFC" };
const MODE_ICON: Record<Mode, string> = { all: "text-brand", any: "text-[#7C3AED]", optional: "text-ink-2" };

/** Groupes saisis → corps de l'API ; les lignes sans libellé et les groupes vides sont ignorés. */
export function toProofsIn(groups: DraftGroup[]): ProofsIn {
  return {
    groups: groups
      .map((g) => ({
        logic: g.mode === "any" ? ("any" as const) : ("all" as const),
        optional: g.mode === "optional",
        requirements: g.requirements
          .filter((r) => r.label.trim())
          .map((r) => ({
            kind: r.kind,
            label: r.label.trim(),
            instructions: "",
            items: r.kind === "checklist" ? r.items.split(",").map((i) => i.trim()).filter(Boolean) : [],
          })),
      }))
      .filter((g) => g.requirements.length),
  };
}

/** Message d'erreur si une checklist n'a aucun élément, sinon null. */
export function draftProblem(groups: DraftGroup[]): string | null {
  const empty = groups.some((g) => g.requirements.some((r) => r.kind === "checklist" && r.label.trim() && !r.items.split(",").some((i) => i.trim())));
  return empty ? "Une checklist contient au moins un élément (séparés par des virgules)." : null;
}

export function ProofGroupsEditor({ groups, onChange, error }: { groups: DraftGroup[]; onChange: Dispatch<SetStateAction<DraftGroup[]>>; error?: string | null }) {
  const root = useRef<HTMLDivElement>(null);
  const nextKey = useRef(1000);

  const flip = (update: () => void, duration = 0.3) => {
    const targets = () => root.current?.querySelectorAll(".pg-card, .pg-row") ?? [];
    const state = Flip.getState(targets());
    update();
    requestAnimationFrame(() => Flip.from(state, { duration: prefersReducedMotion() ? 0 : duration, ease: "power3.out", targets: targets() }));
  };
  const enter = (selector: string, from: gsap.TweenVars, focus = true) =>
    requestAnimationFrame(() => {
      const el = root.current?.querySelector<HTMLElement>(selector);
      if (focus) el?.querySelector<HTMLInputElement>("input")?.focus();
      if (el && !prefersReducedMotion()) gsap.from(el, { ...from, clearProps: "height" });
    });
  const leave = (selector: string, to: gsap.TweenVars, apply: () => void) => {
    const el = root.current?.querySelector(selector);
    if (!el || prefersReducedMotion()) return apply();
    gsap.to(el, { ...to, ease: "power2.in", onComplete: () => flip(apply) });
  };

  const addGroup = () => {
    const key = nextKey.current++;
    const reqKey = nextKey.current++;
    onChange((gs) => [...gs, { key, mode: gs.length ? "any" : "all", requirements: [{ key: reqKey, kind: "link", label: "", items: "" }] }]);
    enter(`[data-group="${key}"]`, { autoAlpha: 0, y: 12, height: 0, duration: 0.35 });
  };
  const removeGroup = (key: number) =>
    leave(`[data-group="${key}"]`, { autoAlpha: 0, x: 12, height: 0, duration: 0.26 }, () => onChange((gs) => gs.filter((g) => g.key !== key)));
  const addRequirement = (groupKey: number) => {
    const key = nextKey.current++;
    onChange((gs) => gs.map((g) => (g.key === groupKey ? { ...g, requirements: [...g.requirements, { key, kind: "link", label: "", items: "" }] } : g)));
    enter(`[data-req="${key}"]`, { autoAlpha: 0, y: 8, height: 0, duration: 0.28 });
  };
  const removeRequirement = (groupKey: number, key: number) =>
    leave(`[data-req="${key}"]`, { autoAlpha: 0, x: 8, height: 0, duration: 0.22 }, () =>
      onChange((gs) => gs.map((g) => (g.key === groupKey ? { ...g, requirements: g.requirements.filter((r) => r.key !== key) } : g))),
    );
  const patch = (groupKey: number, key: number, change: Partial<DraftRequirement>) =>
    onChange((gs) => gs.map((g) => (g.key === groupKey ? { ...g, requirements: g.requirements.map((r) => (r.key === key ? { ...r, ...change } : r)) } : g)));
  const setMode = (groupKey: number, mode: Mode) => {
    onChange((gs) => gs.map((g) => (g.key === groupKey ? { ...g, mode } : g)));
    const head = root.current?.querySelector(`[data-group="${groupKey}"] .pg-head`);
    if (head && !prefersReducedMotion()) gsap.to(head, { backgroundColor: MODE_TINT[mode], duration: 0.22, ease: "power2.out" });
  };

  return (
    <div ref={root} className="mt-3 space-y-3">
      {!groups.length && (
        <p className="pg-empty rounded-card border border-dashed border-line bg-bg px-4 py-3 text-[13.5px] text-ink-2">
          Aucune preuve demandée : la tâche pourra être soumise sans preuve.
        </p>
      )}
      {groups.map((g) => (
        <div key={g.key} data-group={g.key} className="pg-card overflow-hidden rounded-card border border-line bg-surface">
          <div className="pg-head flex items-center gap-2 px-3 py-2" style={{ backgroundColor: MODE_TINT[g.mode] }}>
            <Layers className={`size-[18px] ${MODE_ICON[g.mode]}`} aria-hidden />
            <span className="flex-1 text-[14.5px] font-semibold text-ink">{MODE_LABELS[g.mode]}</span>
            <SelectMenu
              label="Règle du groupe"
              value={g.mode}
              align="right"
              options={(Object.keys(MODE_LABELS) as Mode[]).map((m) => ({ value: m, label: MODE_LABELS[m] }))}
              onChange={(m) => setMode(g.key, m)}
              buttonClassName="h-8 bg-surface text-[13px]"
            />
            <button type="button" onClick={() => removeGroup(g.key)} className="rounded p-1.5 text-ink-3 transition-colors hover:text-danger-text" aria-label={`Supprimer le groupe ${MODE_LABELS[g.mode]}`}>
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
          <ul className="px-3 py-1">
            {!g.requirements.length && <li className="py-2 text-[13px] text-ink-2">Aucune preuve ajoutée.</li>}
            {g.requirements.map((r, i) => {
              const Icon = KIND_ICONS[r.kind];
              return (
                <li key={r.key} data-req={r.key} className="pg-row group border-b border-line/70 py-1.5 last:border-b-0">
                  <div className="flex items-center gap-2">
                    <Dropdown
                      trigger={({ open, toggle }) => (
                        <button type="button" onClick={toggle} aria-expanded={open} aria-label={`Type de la preuve ${i + 1} : ${KIND_LABELS[r.kind]}`} className="flex items-center gap-0.5 rounded-md p-1 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink">
                          <Icon className="size-4" aria-hidden />
                          <ChevronDown className="menu-chevron size-3" aria-hidden />
                        </button>
                      )}
                    >
                      {(close) => (
                        <div role="menu" className="min-w-[150px]">
                          {KINDS.map((k) => {
                            const KIcon = KIND_ICONS[k];
                            return (
                              <button key={k} type="button" role="menuitem" onClick={() => (patch(g.key, r.key, { kind: k }), close())} className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[14px] hover:bg-surface-2 ${k === r.kind ? "font-semibold text-brand" : "text-ink"}`}>
                                <KIcon className="size-4" aria-hidden />
                                {KIND_LABELS[k]}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </Dropdown>
                    <input
                      value={r.label}
                      onChange={(e) => patch(g.key, r.key, { label: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.ctrlKey && !e.metaKey) {
                          e.preventDefault();
                          addRequirement(g.key);
                        }
                      }}
                      maxLength={200}
                      placeholder="Ex. Lien de la démo enregistrée"
                      aria-label={`Preuve ${i + 1}`}
                      className="h-8 min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 text-[14px] text-ink outline-none transition-[border-color,background-color] duration-150 placeholder:text-ink-3 hover:bg-surface-2 focus:border-brand focus:bg-surface"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        if (!prefersReducedMotion()) gsap.fromTo(e.currentTarget, { scale: 1 }, { scale: 0.88, duration: 0.08, yoyo: true, repeat: 1 });
                        removeRequirement(g.key, r.key);
                      }}
                      className="rounded p-1.5 text-ink-3 opacity-60 transition-[opacity,color] duration-150 group-hover:opacity-100 hover:text-danger-text"
                      aria-label={`Supprimer la preuve ${i + 1}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                  {r.kind === "checklist" && (
                    <input
                      value={r.items}
                      onChange={(e) => patch(g.key, r.key, { items: e.target.value })}
                      placeholder="Éléments à cocher, séparés par des virgules"
                      aria-label={`Éléments de la checklist ${i + 1}`}
                      className="mt-1 ml-9 h-8 w-[calc(100%-4.5rem)] rounded-md border border-line bg-surface px-2 text-[13px] text-ink outline-none placeholder:text-ink-3 focus:border-brand"
                    />
                  )}
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={() => addRequirement(g.key)} className="mx-3 mb-2 inline-flex items-center gap-1.5 rounded px-1 py-1 text-[14px] font-medium text-brand transition-transform duration-150 hover:text-[#1D4ED8] active:scale-[0.98]">
            <Plus className="size-4" aria-hidden />
            Ajouter une preuve
          </button>
        </div>
      ))}
      {error && (
        <p role="alert" className="text-[13px] text-danger-text">
          {error}
        </p>
      )}
      <button type="button" onClick={addGroup} className="inline-flex items-center gap-1.5 rounded-button border border-brand px-3.5 py-2 text-[14px] font-medium text-brand transition-[transform,background-color] duration-150 hover:bg-[#EFF6FF] active:scale-[0.98]">
        <Plus className="size-4" aria-hidden />
        Ajouter un groupe
      </button>
    </div>
  );
}
