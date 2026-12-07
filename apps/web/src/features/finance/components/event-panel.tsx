"use client";

import { AlertCircle, ArrowDownToLine, CircleSlash, FileText, Info, Layers, UploadCloud, Wallet, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { formatBytes, uploadFile } from "@/features/proofs/queries";
import { Avatar, usePeople } from "@/features/tasks/components/bits";
import { DiscardDialog, FieldError, Label, inputClass } from "@/features/tasks/components/create-task-panel";
import { formatDateTime, isoDay } from "@/features/tasks/queries";
import { useMonth, useRecordEvent, type FinancialEvent } from "../queries";
import { useMoney } from "./bits";

type Kind = "recovery" | "correction" | "cancellation";
type Errors = Partial<Record<"person" | "amount" | "fine" | "note", string>>;
const KINDS: { kind: Kind; icon: typeof Wallet }[] = [
  { kind: "recovery", icon: ArrowDownToLine },
  { kind: "correction", icon: Layers },
  { kind: "cancellation", icon: CircleSlash },
];

/** Panneau « Enregistrer une écriture » (maquette 22) : on n'ajoute jamais qu'une ligne au journal. */
export function EventPanel({ events, onClose, onCreated }: { events: FinancialEvent[]; onClose: () => void; onCreated: (e: FinancialEvent) => void }) {
  const t = useTranslations("finance.panel");
  const tc = useTranslations("common");
  const { orgId } = useWorkspace();
  const people = usePeople(orgId);
  const money = useMoney();
  const toast = useToast();
  const record = useRecordEvent(orgId);
  const current = useMonth(orgId, isoDay(new Date()).slice(0, 7));
  const root = useRef<HTMLDivElement>(null);
  const fields = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(typeof document !== "undefined" ? document.activeElement : null);
  // Une clé par ouverture du panneau : un double clic ou une nouvelle tentative ne crée qu'une écriture.
  const [key] = useState(() => crypto.randomUUID());
  const [kind, setKind] = useState<Kind>("recovery");
  const [person, setPerson] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState<1 | -1>(-1);
  const [fine, setFine] = useState<string | null>(null);
  const [reference, setReference] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<{ id: string; name: string; size: number } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const dirty = !!(person || amount || reference.trim() || note.trim() || file);

  const debt = current.data?.lines.find((l) => l.person_id === person)?.debt_end ?? 0;
  const cancelled = new Set(events.filter((e) => e.cancels_id).map((e) => e.cancels_id));
  const fines = events.filter((e) => e.kind === "fine_due" && e.person_id === person && !cancelled.has(e.id));
  const target = fines.find((f) => f.id === fine);

  useGSAP(
    () => {
      if (prefersReducedMotion()) gsap.from(".p-panel, .p-scrim", { autoAlpha: 0, duration: 0.12 });
      else
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .from(".p-scrim", { autoAlpha: 0, duration: 0.3 }, 0)
          .from(".p-panel", { xPercent: 100, autoAlpha: 0, duration: 0.45, ease: "power3.out" }, 0)
          .from(".p-title", { autoAlpha: 0, x: 8, duration: 0.25 }, 0.12)
          .from(".p-seg", { autoAlpha: 0, y: 6, duration: 0.25, stagger: 0.05 }, 0.16)
          .from(".p-field", { autoAlpha: 0, y: 8, duration: 0.25, stagger: 0.045, clearProps: "transform" }, 0.2)
          .from(".p-foot", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.28);
    },
    { scope: root },
  );
  // Changer de type remplace les champs : léger fondu enchaîné (spec 22).
  useGSAP(() => {
    if (fields.current && !prefersReducedMotion()) gsap.from(fields.current.querySelectorAll(".k-field"), { autoAlpha: 0, y: 6, duration: 0.22, stagger: 0.04, ease: "power2.out", clearProps: "transform" });
  }, { dependencies: [kind], scope: root });

  const close = () => {
    const reduce = prefersReducedMotion();
    gsap
      .timeline({ onComplete: () => (onClose(), (opener.current as HTMLElement | null)?.focus?.()) })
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

  async function attach(f: File) {
    setProgress(0);
    try {
      const stored = await uploadFile(orgId, f, setProgress);
      setFile({ id: stored.id, name: f.name, size: f.size });
    } catch (error) {
      setApiError(errorMessage(error));
    } finally {
      setProgress(null);
    }
  }

  async function submit() {
    const value = Number(amount.replace(/\s/g, ""));
    const found: Errors = {};
    if (!person) found.person = t("errPerson");
    if (kind !== "cancellation" && !(Number.isInteger(value) && value > 0)) found.amount = t("errAmount");
    if (kind === "recovery" && value > debt) found.amount = t("errDebt", { amount: money(debt) });
    if (kind === "cancellation" && !target) found.fine = t("errFine");
    if (kind !== "recovery" && !note.trim()) found.note = t("errNote");
    setErrors(found);
    setApiError(null);
    if (Object.keys(found).length) return root.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
    try {
      const created = await record.mutateAsync({
        key,
        body: {
          person_id: person!,
          kind,
          amount: kind === "correction" ? value * direction : kind === "cancellation" ? 0 : value,
          cancels_id: kind === "cancellation" ? target!.id : null,
          reference: reference.trim() || null,
          note: note.trim(),
          file_id: file?.id ?? null,
        },
      });
      setDone(true);
      toast(t(`created.${kind}`));
      onCreated(created);
      gsap.delayedCall(prefersReducedMotion() ? 0 : 0.3, close);
    } catch (error) {
      setApiError(errorMessage(error));
    }
  }

  return (
    <div ref={root} className="fixed inset-0 z-50">
      <div className="p-scrim absolute inset-0 bg-[rgb(11_18_32/0.32)]" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-title"
        onSubmit={(e) => (e.preventDefault(), !record.isPending && !done && void submit())}
        className="p-panel absolute inset-y-0 right-0 flex w-full max-w-[480px] flex-col border-l border-line bg-surface shadow-[-12px_0_40px_rgba(11,18,32,0.12)] sm:rounded-l-[18px]"
      >
        <header className="flex items-start gap-3 px-6 pt-6 pb-4">
          <div className="p-title flex-1">
            <h2 id="event-title" className="text-[24px] font-bold tracking-[-0.01em] text-ink">
              {t("title")}
            </h2>
            <p className="mt-1 text-[14.5px] text-ink-2">{t("subtitle")}</p>
          </div>
          <button type="button" onClick={requestClose} className="rounded-button p-2 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink" aria-label={tc("close")}>
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div ref={fields} className="flex-1 space-y-5 overflow-y-auto px-6 pb-6">
          {apiError && (
            <div role="alert" className="flex items-start gap-2 rounded-input border border-(--c-fde68a) bg-(--c-fffbeb) p-3 text-[13.5px] text-warning-text">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {apiError}
            </div>
          )}

          <fieldset>
            <legend className="mb-1.5 text-[13.5px] font-semibold text-ink">{t("kind")}</legend>
            <div className="grid grid-cols-3 gap-2" role="radiogroup">
              {KINDS.map(({ kind: k, icon: Icon }) => (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={kind === k}
                  onClick={() => (setKind(k), setErrors({}))}
                  className={`p-seg flex flex-col items-center gap-1 rounded-input border px-2 py-3 text-[14px] font-medium transition-colors duration-200 ${kind === k ? "border-brand bg-(--c-eff6ff) text-brand" : "border-line text-ink-2 hover:bg-surface-2 hover:text-ink"}`}
                >
                  <Icon className="size-5" aria-hidden />
                  {t(`kinds.${k}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="p-field relative focus-within:z-10">
            <Label required>{t("person")}</Label>
            <SelectMenu
              label={t("person")}
              value={person}
              placeholder={t("personPlaceholder")}
              options={people.members.map((m) => ({ value: m.user_id, label: m.full_name, icon: <Avatar name={m.full_name} size={24} /> }))}
              onChange={(v) => (setPerson(v), setFine(null), setErrors((er) => ({ ...er, person: undefined })))}
              buttonClassName={errors.person ? "border-danger!" : ""}
            />
            <FieldError message={errors.person} />
            {person && (
              <p className="mt-2 flex items-center gap-2 rounded-input bg-(--c-fffbeb) px-3 py-2 text-[13.5px] text-ink">
                <Wallet className="size-4 text-warning-text" aria-hidden />
                {t("debt")} <strong className="tabular-nums">{money(debt)}</strong>
              </p>
            )}
          </div>

          {kind === "cancellation" ? (
            <div className="k-field p-field relative focus-within:z-10">
              <Label required>{t("fine")}</Label>
              <SelectMenu
                label={t("fine")}
                value={fine}
                disabled={!person}
                placeholder={person && !fines.length ? t("noFine") : t("finePlaceholder")}
                options={fines.map((f) => ({ value: f.id, label: `${money(f.amount)} · ${f.reference ?? ""} · ${formatDateTime(f.created_at)}` }))}
                onChange={(v) => (setFine(v), setErrors((er) => ({ ...er, fine: undefined })))}
                buttonClassName={errors.fine ? "border-danger!" : ""}
              />
              <FieldError message={errors.fine} />
            </div>
          ) : (
            <div className="k-field p-field">
              <Label htmlFor="event-amount" required>
                {t("amount")}
              </Label>
              {kind === "correction" && (
                <div className="mb-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("direction")}>
                  {([-1, 1] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      role="radio"
                      aria-checked={direction === d}
                      onClick={() => setDirection(d)}
                      className={`h-9 rounded-input border text-[13.5px] font-medium transition-colors ${direction === d ? "border-brand bg-(--c-eff6ff) text-brand" : "border-line text-ink-2 hover:text-ink"}`}
                    >
                      {t(d < 0 ? "decrease" : "increase")}
                    </button>
                  ))}
                </div>
              )}
              <div className="relative">
                <input
                  id="event-amount"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => (setAmount(e.target.value.replace(/[^\d\s]/g, "")), setErrors((er) => ({ ...er, amount: undefined })))}
                  aria-invalid={errors.amount ? true : undefined}
                  className={`${inputClass(!!errors.amount)} pr-16 text-right font-semibold tabular-nums`}
                  placeholder="0"
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[13.5px] text-ink-2">{tc("currency")}</span>
              </div>
              <FieldError message={errors.amount} />
            </div>
          )}

          <div className="k-field p-field">
            <Label htmlFor="event-ref">{t("reference")}</Label>
            <input id="event-ref" value={reference} maxLength={200} onChange={(e) => setReference(e.target.value)} placeholder={t("referencePlaceholder")} className={inputClass(false)} />
          </div>

          <div className="k-field p-field">
            <Label>{t("file")}</Label>
            {file ? (
              <p className="flex items-center gap-2 rounded-input border border-line px-3 py-2.5 text-[14px] text-ink">
                <FileText className="size-4 text-brand" aria-hidden />
                <span className="flex-1 truncate">{file.name}</span>
                <span className="text-[12.5px] text-ink-2">{formatBytes(file.size)}</span>
                <button type="button" onClick={() => setFile(null)} aria-label={t("removeFile")} className="rounded p-1 text-ink-2 hover:text-ink">
                  <X className="size-4" aria-hidden />
                </button>
              </p>
            ) : (
              <label className="flex cursor-pointer flex-col items-center gap-1 rounded-input border border-dashed border-line px-4 py-5 text-center text-[13.5px] text-ink-2 transition-colors hover:border-brand hover:bg-(--c-f8fbff)">
                <UploadCloud className="size-6 text-ink-2" aria-hidden />
                <span className="font-semibold text-ink">{progress !== null ? t("uploading", { pct: Math.round(progress * 100) }) : t("drop")}</span>
                {t("fileHint")}
                <input type="file" accept="application/pdf,image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && void attach(e.target.files[0])} />
              </label>
            )}
          </div>

          <div className="k-field p-field">
            <Label htmlFor="event-note" required={kind !== "recovery"}>
              {t(kind === "recovery" ? "noteOptional" : "reason")}
            </Label>
            <textarea
              id="event-note"
              rows={3}
              maxLength={2000}
              value={note}
              onChange={(e) => (setNote(e.target.value), setErrors((er) => ({ ...er, note: undefined })))}
              aria-invalid={errors.note ? true : undefined}
              className={`${inputClass(!!errors.note)} h-auto resize-y py-2.5`}
            />
            <FieldError message={errors.note} />
          </div>

          <p className="p-field flex gap-2 rounded-input border border-(--c-bfdbfe) bg-(--c-eff6ff) px-3 py-2.5 text-[13.5px] text-ink">
            <Info className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
            {t("appendOnly")}
          </p>
        </div>

        <footer className="p-foot flex justify-end gap-2 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={requestClose}>
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={record.isPending} disabled={progress !== null}>
            {t("save")}
          </Button>
        </footer>
      </form>
      {confirming && <DiscardDialog onKeep={() => setConfirming(false)} onDiscard={() => (setConfirming(false), close())} />}
    </div>
  );
}
