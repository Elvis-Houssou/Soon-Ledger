"use client";

import { AlertCircle, CalendarDays, Check, Info, Link2, Send, Video, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { useToast } from "@/components/ui/toast";
import { useWorkspace } from "@/components/layout/workspace";
import { errorMessage } from "@/lib/api";
import { DiscardDialog, FieldError, Label, inputClass } from "@/features/tasks/components/create-task-panel";
import { SOURCES, SUMMARY_MAX, todayIn, useSaveRecap, type Meeting, type Recap } from "../queries";
import { useSourceLabel } from "./labels";

type Errors = Partial<Record<"title" | "date" | "url" | "summary", string>>;
const NONE = "none";

/** Panneau « Publier un récapitulatif » (maquette 33) ; sert aussi à le modifier. */
export function RecapPanel({ recap, meetings, timezone, onClose }: { recap?: Recap; meetings: Meeting[]; timezone: string; onClose: () => void }) {
  const t = useTranslations("meetings");
  const tc = useTranslations("common");
  const sourceLabel = useSourceLabel();
  const { orgId } = useWorkspace();
  const save = useSaveRecap(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(typeof document !== "undefined" ? document.activeElement : null);

  const [meetingId, setMeetingId] = useState(recap ? (recap.meeting_id ?? NONE) : (meetings[0]?.id ?? NONE));
  const [heldOn, setHeldOn] = useState(recap?.held_on ?? todayIn(timezone));
  const [title, setTitle] = useState(recap?.title ?? meetings[0]?.title ?? "");
  const [source, setSource] = useState(recap?.source || "google_meet");
  const [url, setUrl] = useState(recap?.recording_url ?? "");
  const [summary, setSummary] = useState(recap?.summary ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const [dirty, setDirty] = useState(false);
  const counter = useRef<HTMLSpanElement>(null);
  const near = summary.length > SUMMARY_MAX * 0.95;

  useGSAP(
    () => {
      if (prefersReducedMotion()) gsap.from(".p-panel, .p-scrim", { autoAlpha: 0, duration: 0.12 });
      else
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .from(".p-scrim", { autoAlpha: 0, duration: 0.3 }, 0)
          .from(".p-panel", { xPercent: 100, autoAlpha: 0, duration: 0.45, ease: "power3.out" }, 0)
          .from(".p-close", { scale: 0.85, duration: 0.2, ease: "back.out(1.2)" }, 0.1)
          .from(".p-title, .p-sub", { autoAlpha: 0, x: 8, duration: 0.25, stagger: 0.05 }, 0.12)
          .from(".p-field", { autoAlpha: 0, y: 12, duration: 0.3, stagger: 0.045, ease: "power3.out", clearProps: "transform" }, 0.18)
          .from(".p-foot", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.3);
      gsap.delayedCall(prefersReducedMotion() ? 0.05 : 0.2, () => root.current?.querySelector<HTMLTextAreaElement>(recap ? "#recap-summary" : "#recap-title")?.focus());
    },
    { scope: root },
  );

  const close = () => {
    const reduce = prefersReducedMotion();
    gsap
      .timeline({ onComplete: () => (onClose(), (opener.current as HTMLElement | null)?.focus?.()) })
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

  const pickMeeting = (id: string) => {
    setDirty(true);
    // Le titre suit la réunion tant qu'il n'a pas été personnalisé.
    const previous = meetings.find((m) => m.id === meetingId)?.title ?? "";
    if (!title.trim() || title === previous) setTitle(meetings.find((m) => m.id === id)?.title ?? "");
    setMeetingId(id);
  };

  async function submit() {
    const found: Errors = {};
    if (!title.trim()) found.title = t("errRecapTitle");
    if (!heldOn) found.date = t("errDate");
    if (url.trim() && !/^https?:\/\/\S+$/i.test(url.trim())) found.url = t("errUrl");
    if (!summary.trim()) found.summary = t("errSummary");
    setErrors(found);
    setApiError(null);
    if (Object.keys(found).length) {
      const first = root.current?.querySelector<HTMLElement>("[aria-invalid=true]");
      first?.focus();
      if (first && !prefersReducedMotion()) gsap.fromTo(first, { x: 0 }, { keyframes: { x: [-3, 3, 0] }, duration: 0.25, ease: "power2.inOut" });
      return;
    }
    try {
      await save.mutateAsync({
        id: recap?.id,
        body: { meeting_id: meetingId === NONE ? null : meetingId, title: title.trim(), held_on: heldOn, source, recording_url: url.trim(), summary: summary.trim() },
      });
      setDone(true);
      toast(t(recap ? "recapUpdated" : "recapPublished"));
      gsap.delayedCall(prefersReducedMotion() ? 0 : 0.35, close);
    } catch (error) {
      setApiError(errorMessage(error));
      requestAnimationFrame(() => !prefersReducedMotion() && gsap.from(".p-api-error", { autoAlpha: 0, y: -8, duration: 0.25 }));
    }
  }

  const onSummary = (value: string) => {
    const jump = Math.abs(value.length - summary.length) > 40; // collage
    setSummary(value);
    setDirty(true);
    setErrors((er) => ({ ...er, summary: undefined }));
    if (jump && !prefersReducedMotion()) gsap.fromTo(counter.current, { y: -4, autoAlpha: 0.4 }, { y: 0, autoAlpha: 1, duration: 0.25, ease: "power2.out" });
  };

  return (
    <div ref={root} className="fixed inset-0 z-50">
      <div className="p-scrim absolute inset-0 bg-[rgb(11_18_32/0.32)]" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        noValidate
        aria-modal="true"
        aria-labelledby="recap-panel-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!save.isPending && !done) void submit();
        }}
        className="p-panel absolute inset-y-0 right-0 flex w-full max-w-[580px] flex-col border-l border-line bg-surface shadow-[-12px_0_40px_rgba(11,18,32,0.12)] sm:rounded-l-[18px]"
      >
        <header className="flex items-start gap-3 px-6 pt-6 pb-4">
          <div className="flex-1">
            <h2 id="recap-panel-title" className="p-title text-[24px] font-bold tracking-[-0.01em] text-ink">
              {t(recap ? "editRecapTitle" : "publishTitle")}
            </h2>
            <p className="p-sub mt-1 text-[14.5px] text-ink-2">{t("publishSubtitle")}</p>
          </div>
          <button type="button" onClick={requestClose} className="p-close rounded-button p-2 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink" aria-label={tc("close")}>
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="p-body flex-1 space-y-4 overflow-y-auto px-6 pb-6">
          {apiError && (
            <div role="alert" className="p-api-error flex items-start gap-2 rounded-input border border-(--c-fde68a) bg-(--c-fffbeb) p-3 text-[13.5px] text-warning-text">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              {apiError}
            </div>
          )}

          <div className="p-field grid gap-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <Label>{t("linkedMeeting")}</Label>
              <SelectMenu
                label={t("linkedMeeting")}
                icon={<CalendarDays className="size-4 text-ink-2" aria-hidden />}
                value={meetingId}
                options={[...meetings.map((m) => ({ value: m.id, label: m.title })), { value: NONE, label: t("noMeeting") }]}
                onChange={pickMeeting}
              />
            </div>
            <div>
              <Label htmlFor="recap-date" required>
                {t("heldOn")}
              </Label>
              <input
                id="recap-date"
                type="date"
                value={heldOn}
                onChange={(e) => (setHeldOn(e.target.value), setDirty(true), setErrors((er) => ({ ...er, date: undefined })))}
                aria-invalid={errors.date ? true : undefined}
                className={inputClass(!!errors.date)}
              />
              <FieldError message={errors.date} />
            </div>
          </div>

          <div className="p-field">
            <Label htmlFor="recap-title" required>
              {t("recapTitle")}
            </Label>
            <input
              id="recap-title"
              value={title}
              maxLength={200}
              onChange={(e) => (setTitle(e.target.value), setDirty(true), setErrors((er) => ({ ...er, title: undefined })))}
              aria-invalid={errors.title ? true : undefined}
              placeholder={t("recapTitlePlaceholder")}
              className={inputClass(!!errors.title)}
            />
            <FieldError message={errors.title} />
          </div>

          <div className="p-field grid gap-4 sm:grid-cols-2">
            <div>
              <Label>{t("source")}</Label>
              <SelectMenu
                label={t("source")}
                icon={<Video className="size-4 text-ink-2" aria-hidden />}
                value={source}
                options={[...SOURCES, ...(SOURCES.includes(source) ? [] : [source])].map((s) => ({ value: s, label: sourceLabel(s) }))}
                onChange={(v) => (setSource(v), setDirty(true))}
              />
            </div>
            <div>
              <Label htmlFor="recap-url">
                {t("recording")} <span className="font-normal text-ink-2">{t("optional")}</span>
              </Label>
              <div className="group relative">
                <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2 group-focus-within:text-brand" aria-hidden />
                <input
                  id="recap-url"
                  type="url"
                  inputMode="url"
                  value={url}
                  maxLength={500}
                  onChange={(e) => (setUrl(e.target.value), setDirty(true), setErrors((er) => ({ ...er, url: undefined })))}
                  aria-invalid={errors.url ? true : undefined}
                  placeholder="https://"
                  className={`${inputClass(!!errors.url)} pl-9`}
                />
              </div>
              <FieldError message={errors.url} />
            </div>
          </div>

          <div className="p-field">
            <Label htmlFor="recap-summary" required>
              {t("summary")}
            </Label>
            <p className="mb-2 flex items-start gap-2 rounded-input border border-(--c-bfdbfe) bg-(--c-eff6ff) px-3 py-2 text-[13.5px] text-(--c-1d4ed8)">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              {t("summaryHint")}
            </p>
            <textarea
              id="recap-summary"
              value={summary}
              maxLength={SUMMARY_MAX}
              rows={12}
              onChange={(e) => onSummary(e.target.value)}
              aria-invalid={errors.summary ? true : undefined}
              placeholder={t("summaryPlaceholder")}
              className={`w-full resize-y rounded-input border bg-surface px-3 py-2.5 text-[14px] leading-relaxed text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)] ${
                errors.summary ? "border-danger" : near ? "border-(--c-fcd34d)" : "border-line"
              }`}
            />
            <div className="mt-1 flex items-start justify-between gap-3">
              <FieldError message={errors.summary} />
              <span ref={counter} className={`ml-auto text-[12.5px] tabular-nums transition-colors duration-200 ${near ? "text-warning-text" : "text-ink-3"}`}>
                {summary.length.toLocaleString()} / {SUMMARY_MAX.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <footer className="p-foot flex items-center justify-end gap-3 border-t border-line px-6 py-4">
          <Button type="button" variant="secondary" onClick={requestClose}>
            {tc("cancel")}
          </Button>
          <Button type="submit" loading={save.isPending} className="min-w-[140px] active:scale-[0.97]">
            {done ? (
              <>
                <Check className="size-4" aria-hidden />
                {t("saved")}
              </>
            ) : (
              !save.isPending && (
                <>
                  <Send className="size-4" aria-hidden />
                  {t(recap ? "save" : "publish")}
                </>
              )
            )}
          </Button>
        </footer>
      </form>

      {confirming && <DiscardDialog onKeep={() => setConfirming(false)} onDiscard={() => (setConfirming(false), close())} />}
    </div>
  );
}
