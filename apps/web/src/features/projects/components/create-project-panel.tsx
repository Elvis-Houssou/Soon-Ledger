"use client";

import { AlertCircle, CalendarDays, Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { DiscardDialog, FieldError, Label, inputClass } from "@/features/tasks/components/create-task-panel";
import { useCreateProject } from "@/features/tasks/queries";

type Errors = Partial<Record<"name" | "dates", string>>;
const DESCRIPTION_MAX = 200;

/** Panneau « Nouveau projet » (maquette 12) : nom, description, responsable, membres, dates. */
export function CreateProjectPanel({ onClose }: { onClose: () => void }) {
  const { orgId, me } = useWorkspace();
  const people = usePeople(orgId);
  const create = useCreateProject(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(typeof document !== "undefined" ? document.activeElement : null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [owner, setOwner] = useState<string>(me.user_id);
  const [members, setMembers] = useState<string[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const dirty = !!(name || description || members.length || start || end);

  // Ouverture (spec 12, § 12.1 et 13) : voile, panneau depuis la droite, titre, champs en cascade, pied fixe.
  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.from(".p-panel, .p-scrim", { autoAlpha: 0, duration: 0.12 });
      } else {
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .from(".p-scrim", { autoAlpha: 0, duration: 0.3 }, 0)
          .from(".p-panel", { xPercent: 100, autoAlpha: 0, duration: 0.45, ease: "power3.out" }, 0)
          .from(".p-close", { scale: 0.85, duration: 0.2, ease: "back.out(1.2)" }, 0.1)
          .from(".p-title", { autoAlpha: 0, x: 8, duration: 0.25 }, 0.12)
          .from(".p-sub", { autoAlpha: 0, y: 6, duration: 0.25 }, 0.15)
          .from(".p-field", { autoAlpha: 0, y: 8, duration: 0.25, stagger: 0.045, clearProps: "transform" }, 0.1)
          .from(".p-foot", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.2);
      }
      // Le champ est masqué (autoAlpha) pendant l'entrée : le focus attend qu'il soit visible.
      gsap.delayedCall(prefersReducedMotion() ? 0.05 : 0.2, () => root.current?.querySelector<HTMLInputElement>("#project-name")?.focus());
    },
    { scope: root },
  );

  const close = () => {
    const reduce = prefersReducedMotion();
    gsap
      .timeline({
        onComplete: () => {
          onClose();
          (opener.current as HTMLElement | null)?.focus?.();
        },
      })
      .to(".p-body, .p-foot", { autoAlpha: 0, duration: reduce ? 0 : 0.15, ease: "power2.in" }, 0)
      .to(".p-panel", { xPercent: reduce ? 0 : 100, autoAlpha: reduce ? 0 : 1, duration: reduce ? 0.1 : 0.35, ease: "power2.in" }, 0)
      .to(".p-scrim", { autoAlpha: 0, duration: reduce ? 0.1 : 0.25, ease: "power2.in" }, 0);
  };
  const requestClose = () => (dirty && !done ? setConfirming(true) : close());

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !confirming && !(e.target as HTMLElement).closest("[aria-expanded=true]")) requestClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  async function submit() {
    const found: Errors = {};
    if (!name.trim()) found.name = "Donnez un nom au projet.";
    if (start && end && end < start) found.dates = "La fin prévue doit suivre la date de début.";
    setErrors(found);
    setApiError(null);
    if (Object.keys(found).length) {
      root.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }
    try {
      await create.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        owner_id: owner,
        member_ids: members.filter((id) => id !== owner),
        start_date: start || null,
        end_date: end || null,
      });
      setDone(true);
      toast("Le projet a été créé.");
      // Coche de confirmation sur le bouton, puis fermeture (spec 12, § 19.2).
      gsap.delayedCall(prefersReducedMotion() ? 0 : 0.35, close);
    } catch (error) {
      setApiError(errorMessage(error));
      requestAnimationFrame(() => !prefersReducedMotion() && gsap.from(".p-api-error", { autoAlpha: 0, y: -8, duration: 0.25 }));
    }
  }

  const memberOptions = people.members.map((m) => ({
    value: m.user_id,
    label: m.user_id === me.user_id ? `${m.full_name} (moi)` : m.full_name,
    icon: <Avatar name={m.full_name} size={22} />,
  }));

  return (
    <div ref={root} className="fixed inset-0 z-50">
      <div className="p-scrim absolute inset-0 bg-[rgb(11_18_32/0.32)]" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-panel-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!create.isPending && !done) void submit();
        }}
        className="p-panel absolute inset-y-0 right-0 flex w-full max-w-[500px] flex-col border-l border-line bg-surface shadow-[-12px_0_40px_rgba(11,18,32,0.12)] sm:rounded-l-[18px]"
      >
        <header className="flex items-start gap-3 px-6 pt-6 pb-4">
          <div className="flex-1">
            <h2 id="project-panel-title" className="p-title text-[26px] font-bold tracking-[-0.01em] text-ink">
              Nouveau projet
            </h2>
            <p className="p-sub mt-1 text-[14.5px] text-ink-2">Créez un nouveau projet et définissez les premières informations.</p>
          </div>
          <button type="button" onClick={requestClose} className="p-close rounded-button p-2 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink" aria-label="Fermer">
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="p-body flex-1 space-y-5 overflow-y-auto px-6 pb-6">
          {apiError && (
            <div role="alert" className="p-api-error flex items-start gap-2 rounded-input border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[13.5px] text-warning-text">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {apiError}
            </div>
          )}

          <div className="p-field">
            <Label htmlFor="project-name" required>
              Nom du projet
            </Label>
            <input
              id="project-name"
              value={name}
              maxLength={200}
              onChange={(e) => {
                setName(e.target.value);
                setErrors((er) => ({ ...er, name: undefined }));
              }}
              aria-invalid={errors.name ? true : undefined}
              placeholder="Ex. : SOON TRADE"
              className={inputClass(!!errors.name)}
            />
            <FieldError message={errors.name} />
          </div>

          <div className="p-field">
            <Label htmlFor="project-description">Description</Label>
            <textarea
              id="project-description"
              value={description}
              maxLength={DESCRIPTION_MAX}
              rows={3}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Décrivez brièvement l'objectif et le périmètre du projet…"
              className="w-full resize-none rounded-input border border-line bg-surface px-3 py-2.5 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]"
            />
            <p className="mt-1 text-right text-[12.5px] text-ink-3 tabular-nums">
              {description.length} / {DESCRIPTION_MAX}
            </p>
          </div>

          <div className="p-field">
            <Label required>Responsable</Label>
            <SelectMenu
              label="Responsable"
              value={owner}
              options={memberOptions}
              onChange={(v) => {
                setOwner(v);
                setMembers((list) => list.filter((id) => id !== v));
              }}
            />
          </div>

          <div className="p-field">
            <Label>Membres</Label>
            <MemberPicker
              value={members}
              onChange={setMembers}
              options={memberOptions.filter((o) => o.value !== owner)}
              name={people.name}
            />
          </div>

          <div className="p-field">
            <div className="grid gap-4 sm:grid-cols-2">
              <DateField id="project-start" label="Date de début" value={start} invalid={!!errors.dates} onChange={(v) => (setStart(v), setErrors((er) => ({ ...er, dates: undefined })))} />
              <DateField id="project-end" label="Date de fin prévue" value={end} invalid={!!errors.dates} onChange={(v) => (setEnd(v), setErrors((er) => ({ ...er, dates: undefined })))} />
            </div>
            <FieldError message={errors.dates} />
          </div>

          <p className="p-field text-[13px] text-ink-2">Le projet démarre au statut Actif. Vous pourrez le mettre en pause ou le terminer depuis sa carte.</p>
        </div>

        <footer className="p-foot flex items-center justify-between gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={requestClose}>
            Annuler
          </Button>
          <Button type="submit" loading={create.isPending} className="min-w-[160px] active:scale-[0.97]">
            {done ? (
              <>
                <Check className="size-4" aria-hidden />
                Projet créé
              </>
            ) : (
              !create.isPending && "Créer le projet"
            )}
          </Button>
        </footer>
      </form>

      {confirming && <DiscardDialog title="Abandonner ce projet ?" onKeep={() => setConfirming(false)} onDiscard={() => (setConfirming(false), close())} />}
    </div>
  );
}

function DateField({ id, label, value, invalid, onChange }: { id: string; label: string; value: string; invalid: boolean; onChange: (v: string) => void }) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="group relative">
        <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2 transition-colors duration-150 group-focus-within:text-brand" aria-hidden />
        <input id={id} type="date" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined} className={`${inputClass(invalid)} pl-9`} />
      </div>
    </div>
  );
}

type Option = { value: string; label: string; icon: React.ReactNode };

/** Sélection multiple : puces animées à l'ajout, retrait avec réorganisation (Flip) des puces restantes. */
function MemberPicker({ value, onChange, options, name }: { value: string[]; onChange: (v: string[]) => void; options: Option[]; name: (id: string) => string }) {
  const root = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const added = useRef<string | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (added.current) {
        const chip = root.current?.querySelector(`[data-chip="${added.current}"]`);
        added.current = null;
        if (chip) gsap.from(chip, { autoAlpha: 0, scale: 0.8, y: 5, duration: 0.25, ease: "back.out(1.2)" });
      }
    },
    { scope: root, dependencies: [value.join()] },
  );
  useGSAP(
    () => {
      gsap.to(".mp-chevron", { rotate: open ? 180 : 0, duration: prefersReducedMotion() ? 0 : 0.2 });
      if (!open || prefersReducedMotion()) return;
      gsap.from(".mp-list", { autoAlpha: 0, y: -6, duration: 0.2, ease: "power2.out" });
      gsap.from(".mp-list li", { autoAlpha: 0, x: -4, duration: 0.18, stagger: 0.03 });
    },
    { scope: root, dependencies: [open] },
  );

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const toggle = (id: string) => {
    if (value.includes(id)) return remove(id);
    added.current = id;
    onChange([...value, id]);
  };
  const remove = (id: string) => {
    const chip = root.current?.querySelector(`[data-chip="${id}"]`);
    const commit = () => {
      const state = Flip.getState(root.current?.querySelectorAll(".mp-chip") ?? []);
      onChange(value.filter((x) => x !== id));
      requestAnimationFrame(() => Flip.from(state, { duration: 0.25, ease: "power3.inOut", targets: root.current?.querySelectorAll(".mp-chip") }));
    };
    if (!chip || prefersReducedMotion()) return onChange(value.filter((x) => x !== id));
    gsap.to(chip, { scale: 0.85, autoAlpha: 0, duration: 0.18, ease: "power2.in", onComplete: commit });
  };

  return (
    <div ref={root} className="relative" onKeyDown={(e) => e.key === "Escape" && open && (e.stopPropagation(), setOpen(false))}>
      <div className={`flex min-h-10 items-center gap-2 rounded-input border bg-surface py-1.5 pr-2 pl-2 transition-colors duration-150 ${open ? "border-brand" : "border-line hover:border-[#CBD5E1]"}`}>
        <ul className="flex flex-1 flex-wrap gap-1.5" aria-label="Membres choisis">
          {value.map((id) => (
            <li key={id} data-chip={id} className="mp-chip inline-flex h-7 items-center gap-1.5 rounded-full bg-surface-2 pr-1 pl-1 text-[13px] text-ink">
              <Avatar name={name(id)} size={20} />
              {name(id)}
              <button type="button" onClick={() => remove(id)} aria-label={`Retirer ${name(id)}`} className="rounded-full p-0.5 text-ink-2 transition-colors hover:bg-[#E2E8F0] hover:text-ink">
                <X className="size-3.5" aria-hidden />
              </button>
            </li>
          ))}
          {value.length === 0 && <li className="px-1 text-[14px] text-ink-3">Aucun membre (le responsable en fait partie)</li>}
        </ul>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label="Ajouter des membres" className="rounded-md p-1.5 text-ink-2 hover:bg-surface-2 hover:text-ink">
          <ChevronDown className="mp-chevron size-4" aria-hidden />
        </button>
      </div>
      {open && (
        <ul role="listbox" aria-multiselectable="true" aria-label="Membres" className="mp-list absolute z-40 mt-1.5 max-h-64 w-full overflow-auto rounded-card border border-line bg-surface p-1.5 shadow-[0_12px_32px_-12px_rgb(15_23_42/0.28)]">
          {options.length === 0 && <li className="px-2.5 py-2 text-[14px] text-ink-3">Personne d&apos;autre dans l&apos;organisation.</li>}
          {options.map((o) => {
            const selected = value.includes(o.value);
            return (
              <li
                key={o.value}
                role="option"
                aria-selected={selected}
                tabIndex={0}
                onClick={() => toggle(o.value)}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), toggle(o.value))}
                className={`flex cursor-pointer items-center gap-2 rounded-input px-2.5 py-2 text-[14px] text-ink outline-none transition-colors duration-150 hover:bg-[#EFF6FF] focus-visible:bg-[#EFF6FF] ${selected ? "bg-[#DBEAFE]" : ""}`}
              >
                {o.icon}
                <span className="flex-1">{o.label}</span>
                {selected && <Check className="size-4 text-brand" aria-hidden />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

