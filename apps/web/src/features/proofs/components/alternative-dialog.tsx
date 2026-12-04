"use client";

import { Info, X } from "lucide-react";
import { useLayoutEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/layout/workspace";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { DiscardDialog, FieldError, inputClass, Label } from "@/features/tasks/components/create-task-panel";
import { KIND_LABELS, KINDS, useProposeAlternative, type ProofGroup, type ProofKind, type Requirement } from "../queries";
import { KIND_ICONS } from "./proof-groups-editor";

const LOGIC_LABELS = { all: "Toutes requises", any: "Au moins une" } as const;

/** Écran 15 : l'assigné propose une autre preuve ; l'exigence d'origine reste attendue jusqu'à la décision. */
export function AlternativeDialog({ taskId, requirement: r, group, reviewer, onClose }: { taskId: string; requirement: Requirement; group: ProofGroup; reviewer: string; onClose: () => void }) {
  const { orgId } = useWorkspace();
  const toast = useToast();
  const propose = useProposeAlternative(orgId, taskId);
  const root = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<ProofKind>(r.kind === "link" ? "file" : "link");
  const [label, setLabel] = useState("");
  const [items, setItems] = useState("");
  const [justification, setJustification] = useState("");
  const [tried, setTried] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const OriginIcon = KIND_ICONS[r.kind];

  const itemList = items.split(",").map((i) => i.trim()).filter(Boolean);
  const errors = {
    label: label.trim() ? undefined : "Donnez un intitulé à la preuve proposée.",
    items: kind === "checklist" && !itemList.length ? "Ajoutez au moins un élément (séparés par des virgules)." : undefined,
    justification: justification.trim() ? undefined : "Expliquez pourquoi cette alternative est pertinente.",
  };
  const invalid = Object.values(errors).some(Boolean);
  const dirty = Boolean(label.trim() || items.trim() || justification.trim());

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      gsap.delayedCall(reduce ? 0.05 : 0.45, () => root.current?.querySelector<HTMLInputElement>("#alt-label")?.focus());
      if (reduce) {
        gsap.from([".a-scrim", ".a-box"], { autoAlpha: 0, duration: 0.15 });
        return;
      }
      gsap.from(".a-scrim", { autoAlpha: 0, backdropFilter: "blur(0px)", duration: 0.35, ease: "power2.out" });
      gsap.from(".a-box", { autoAlpha: 0, y: 24, scale: 0.97, duration: 0.4, delay: 0.03, ease: "power3.out" });
      gsap.from(".a-sec", { autoAlpha: 0, y: 10, duration: 0.28, stagger: 0.05, delay: 0.1, ease: "power2.out" });
      gsap.from(".a-origin-icon", { autoAlpha: 0, scale: 0.9, duration: 0.25, delay: 0.19 });
      gsap.from(".a-origin-badge", { autoAlpha: 0, scale: 0.9, duration: 0.25, delay: 0.26, ease: "back.out(1.3)" });
    },
    { scope: root },
  );

  // Verrouillage du défilement de la page en arrière-plan.
  useLayoutEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => void (document.body.style.overflow = previous);
  }, []);

  // Indicateur de sélection partagé : glisse sous l'option choisie.
  useLayoutEffect(() => {
    const target = root.current?.querySelector<HTMLElement>(`[data-kind="${kind}"]`);
    const indicator = root.current?.querySelector(".a-indicator");
    if (!target || !indicator) return;
    gsap.to(indicator, { x: target.offsetLeft, width: target.offsetWidth, duration: prefersReducedMotion() ? 0 : 0.25, ease: "power3.out" });
  }, [kind]);

  const pickKind = (k: ProofKind, button: HTMLElement) => {
    if (k === kind) return;
    setKind(k);
    if (prefersReducedMotion()) return;
    gsap.fromTo(button.querySelector("svg"), { scale: 0.95, opacity: 0.75 }, { scale: 1, opacity: 1, duration: 0.2, ease: "back.out(1.3)" });
  };

  const close = () => {
    const done = () => onClose();
    if (prefersReducedMotion()) return done();
    gsap.to(".a-box", { autoAlpha: 0, y: 12, scale: 0.98, duration: 0.2, ease: "power2.in" });
    gsap.to(".a-scrim", { autoAlpha: 0, duration: 0.22, ease: "power2.in", onComplete: done });
  };
  const requestClose = () => (dirty && !propose.isPending ? setConfirmDiscard(true) : close());

  const send = () => {
    setTried(true);
    if (invalid) {
      if (!prefersReducedMotion()) gsap.fromTo(".a-box", { x: 0 }, { x: 4, duration: 0.06, yoyo: true, repeat: 3, ease: "power1.inOut", clearProps: "x" });
      root.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    propose.mutate(
      { requirement: r.id, body: { kind, label: label.trim(), instructions: "", items: kind === "checklist" ? itemList : [], justification: justification.trim() } },
      {
        onSuccess: () => {
          toast(`Proposition envoyée à ${reviewer}.`);
          close();
        },
        onError: (e) => toast(errorMessage(e), "error"),
      },
    );
  };

  return (
    <div ref={root} className="fixed inset-0 z-[55] grid place-items-center overflow-y-auto p-4" onKeyDown={(e) => e.key === "Escape" && !confirmDiscard && requestClose()}>
      <div className="a-scrim fixed inset-0 bg-[rgb(11_18_32/0.3)] backdrop-blur-[3px] backdrop-saturate-[.85]" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="alt-title"
        noValidate
        onSubmit={(e) => (e.preventDefault(), send())}
        className="a-box relative w-full max-w-[640px] rounded-[16px] border border-line bg-surface p-7 shadow-[0_24px_60px_-20px_rgb(15_23_42/0.45)]"
      >
        <div className="a-sec flex items-start justify-between gap-4">
          <h2 id="alt-title" className="text-[22px] font-semibold text-ink">
            Proposer une preuve alternative
          </h2>
          <button type="button" onClick={requestClose} aria-label="Fermer" className="rounded p-1 text-ink-2 transition-[color,transform] duration-150 hover:rotate-90 hover:text-ink">
            <X className="size-5" aria-hidden />
          </button>
        </div>

        <div className="a-sec mt-4 flex gap-3.5 rounded-card bg-surface-2 px-4 py-3.5 transition-colors duration-200 hover:bg-[#E9EFF8]">
          <OriginIcon className="a-origin-icon mt-0.5 size-5 shrink-0 text-ink-2" aria-hidden />
          <div className="min-w-0">
            <p className="text-[15px] text-ink">
              <strong className="font-semibold">{r.label}</strong> <span className="text-ink-2">— Groupe</span>{" "}
              <span className="a-origin-badge inline-block rounded-full bg-surface px-2 py-0.5 text-[12.5px] text-ink-2">{group.optional ? "Facultative" : LOGIC_LABELS[group.logic]}</span>
            </p>
            {r.instructions && <p className="mt-1 text-[14px] text-ink-2">{r.instructions}</p>}
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className="a-sec mb-2 text-[14.5px] font-semibold text-ink">Type de preuve proposée</legend>
          <div className="a-sec relative grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup">
            <span className="a-indicator pointer-events-none absolute top-0 left-0 hidden h-full rounded-input border border-brand bg-[#EFF6FF] sm:block" aria-hidden />
            {KINDS.map((k) => {
              const Icon = KIND_ICONS[k];
              const on = k === kind;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  data-kind={k}
                  onClick={(e) => pickKind(k, e.currentTarget)}
                  className={`relative flex h-11 items-center justify-center gap-2 rounded-input border text-[14.5px] transition-[color,border-color,background-color] duration-200 active:scale-[0.98] ${
                    on ? "border-brand bg-[#EFF6FF] font-medium text-brand sm:border-transparent sm:bg-transparent" : "border-line text-ink hover:border-[#94A3B8] hover:bg-bg"
                  }`}
                >
                  <Icon className="size-[18px]" aria-hidden />
                  {KIND_LABELS[k]}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="a-sec mt-5">
          <Label htmlFor="alt-label" required>
            Intitulé
          </Label>
          <input
            id="alt-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            maxLength={200}
            placeholder="Ex. Présentation Google Slides partagée"
            aria-invalid={tried && !!errors.label}
            className={inputClass(tried && !!errors.label)}
          />
          <FieldError message={tried ? errors.label : undefined} />
        </div>

        {kind === "checklist" && (
          <div className="mt-4">
            <Label htmlFor="alt-items" required>
              Éléments à cocher
            </Label>
            <input
              id="alt-items"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="Séparés par des virgules"
              aria-invalid={tried && !!errors.items}
              className={inputClass(tried && !!errors.items)}
            />
            <FieldError message={tried ? errors.items : undefined} />
          </div>
        )}

        <div className="a-sec mt-5">
          <Label htmlFor="alt-why" required>
            Pourquoi cette alternative ?
          </Label>
          <div className="relative">
            <textarea
              id="alt-why"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              rows={4}
              maxLength={500}
              aria-invalid={tried && !!errors.justification}
              aria-describedby="alt-why-count"
              className={`${inputClass(tried && !!errors.justification)} h-auto resize-none py-2.5 pb-7`}
            />
            <span id="alt-why-count" className={`pointer-events-none absolute right-3 bottom-2.5 text-[12.5px] tabular-nums ${justification.length >= 480 ? "text-warning-text" : "text-ink-2"}`}>
              {justification.length} / 500
            </span>
          </div>
          <FieldError message={tried ? errors.justification : undefined} />
        </div>

        <p className="a-sec mt-5 flex gap-3 rounded-card bg-[#EFF6FF] px-4 py-3.5 text-[14.5px] text-ink">
          <Info className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden />
          <span>
            <strong className="font-semibold">{reviewer}</strong>, qui vous a assigné cette tâche, devra accepter cette alternative. En attendant, l&apos;exigence d&apos;origine reste attendue.
          </span>
        </p>

        <div className="a-sec mt-6 flex justify-end gap-2.5">
          <Button type="button" variant="secondary" onClick={requestClose} disabled={propose.isPending}>
            Annuler
          </Button>
          <Button type="submit" loading={propose.isPending}>
            {propose.isPending ? "Envoi…" : "Envoyer la proposition"}
          </Button>
        </div>
      </form>
      {confirmDiscard && <DiscardDialog title="Abandonner cette proposition ?" onKeep={() => setConfirmDiscard(false)} onDiscard={close} />}
    </div>
  );
}
