"use client";

import { AlertCircle, Bell, CalendarDays, Check, Clock3, Info, Link2, Plus, Repeat, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { Flip, gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { SelectMenu } from "@/components/ui/menu";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { useWorkspace } from "@/components/layout/workspace";
import { errorMessage } from "@/lib/api";
import { intlLocale } from "@/i18n/client-locale";
import { DiscardDialog, FieldError, Label, inputClass } from "@/features/tasks/components/create-task-panel";
import { DURATIONS, MAX_REMINDERS, REMINDERS, addDays, hhmm, nextDays, shortDay, todayIn, useSaveMeeting, type Meeting } from "../queries";
import { useReminderLabel } from "./labels";

type Mode = "weekly" | "once";
type Errors = Partial<Record<"title" | "days" | "date", string>>;
/** Lundi 7 déc. 2026 : sert seulement à nommer les jours de la semaine. */
const weekdayName = (iso: number) =>
  new Intl.DateTimeFormat(intlLocale(), { weekday: "short", timeZone: "UTC" })
    .format(new Date(Date.UTC(2026, 11, 6 + iso)))
    .replace(".", "")
    .replace(/^./, (c) => c.toUpperCase());

/** Panneau « Planifier une réunion » (maquette 32) ; sert aussi à la modifier. */
export function MeetingPanel({ meeting, timezone, onClose }: { meeting?: Meeting; timezone: string; onClose: () => void }) {
  const t = useTranslations("meetings");
  const tc = useTranslations("common");
  const reminderLabel = useReminderLabel();
  const { orgId } = useWorkspace();
  const save = useSaveMeeting(orgId);
  const toast = useToast();
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(typeof document !== "undefined" ? document.activeElement : null);
  const today = todayIn(timezone);

  const [title, setTitle] = useState(meeting?.title ?? "");
  const [description, setDescription] = useState(meeting?.description ?? "");
  const [mode, setMode] = useState<Mode>(meeting?.on_date ? "once" : "weekly");
  const [weekdays, setWeekdays] = useState<number[]>(meeting?.weekdays ?? []);
  const [onDate, setOnDate] = useState(meeting?.on_date ?? "");
  const [start, setStart] = useState(meeting ? hhmm(meeting.start_time) : "10:00");
  const [duration, setDuration] = useState(meeting?.duration_minutes ?? 60);
  const [location, setLocation] = useState(meeting?.location ?? "");
  const [reminders, setReminders] = useState<number[]>(meeting?.reminders ?? [30, 1440]);
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const [dirty, setDirty] = useState(false);
  const touch = () => setDirty(true);

  // Ouverture (spec 32) : voile, panneau depuis la droite, champs en cascade, pied.
  useGSAP(
    () => {
      if (prefersReducedMotion()) gsap.from(".p-panel, .p-scrim", { autoAlpha: 0, duration: 0.12 });
      else
        gsap
          .timeline({ defaults: { ease: "power2.out" } })
          .from(".p-scrim", { autoAlpha: 0, duration: 0.3 }, 0)
          .from(".p-panel", { xPercent: 100, autoAlpha: 0, duration: 0.45, ease: "power3.out" }, 0)
          .from(".p-close", { scale: 0.85, duration: 0.2, ease: "back.out(1.2)" }, 0.1)
          .from(".p-title", { autoAlpha: 0, x: 8, duration: 0.25 }, 0.12)
          .from(".p-field", { autoAlpha: 0, y: 8, duration: 0.25, stagger: 0.04, clearProps: "transform" }, 0.12)
          .from(".m-day", { autoAlpha: 0, scale: 0.92, duration: 0.25, stagger: 0.035, ease: "back.out(1.1)", clearProps: "transform" }, 0.3)
          .from(".p-foot", { autoAlpha: 0, y: 8, duration: 0.25 }, 0.25);
      gsap.delayedCall(prefersReducedMotion() ? 0.05 : 0.2, () => root.current?.querySelector<HTMLInputElement>("#meeting-title")?.focus());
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

  // Changement de fréquence : le bloc entrant (pastilles ou date) arrive par le bas.
  const seenMode = useRef(mode);
  useGSAP(
    () => {
      if (seenMode.current === mode) return; // pas au montage (ni au double montage du mode strict)
      seenMode.current = mode;
      if (prefersReducedMotion()) return;
      gsap.from(".m-when", { autoAlpha: 0, y: 8, duration: 0.3, ease: "power3.out", clearProps: "transform" });
      if (mode === "weekly") gsap.from(".m-day", { autoAlpha: 0, scale: 0.92, duration: 0.25, stagger: 0.035, ease: "back.out(1.1)", clearProps: "transform" });
    },
    { scope: root, dependencies: [mode] },
  );

  const schedule = mode === "weekly" ? { weekdays, on_date: null } : { weekdays: [], on_date: onDate || null };
  // Aujourd'hui ne compte plus si l'heure de début est déjà passée (heure de l'organisation).
  const nowTime = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: timezone }).format(new Date());
  const preview = nextDays(schedule, start <= nowTime ? addDays(today, 1) : today);
  // Aperçu : remplacement en fondu à chaque recalcul.
  useGSAP(
    () => {
      if (!prefersReducedMotion()) gsap.fromTo(".m-preview-dates", { autoAlpha: 0.35, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: "power2.out" });
    },
    { scope: root, dependencies: [preview.join()] },
  );

  const toggleDay = (d: number, el: HTMLElement) => {
    touch();
    setErrors((er) => ({ ...er, days: undefined }));
    const on = !weekdays.includes(d);
    setWeekdays((list) => (on ? [...list, d].sort() : list.filter((x) => x !== d)));
    if (on && !prefersReducedMotion()) gsap.fromTo(el, { scale: 1 }, { scale: 1.06, duration: 0.11, yoyo: true, repeat: 1, ease: "power2.out" });
  };

  const added = useRef(false);
  useGSAP(
    () => {
      if (!added.current || prefersReducedMotion()) return;
      added.current = false;
      gsap.from(".m-reminder:last-child", { autoAlpha: 0, y: -6, height: 0, duration: 0.28, ease: "power3.out", clearProps: "all" });
    },
    { scope: root, dependencies: [reminders.length] },
  );
  const addReminder = () => {
    const free = REMINDERS.find((m) => !reminders.includes(m));
    if (free === undefined || reminders.length >= MAX_REMINDERS) return;
    touch();
    added.current = true;
    setReminders((list) => [...list, free]);
  };
  const removeReminder = (index: number) => {
    touch();
    const rows = root.current?.querySelectorAll(".m-reminder");
    const commit = () => {
      const state = Flip.getState(rows ?? []);
      setReminders((list) => list.filter((_, i) => i !== index));
      requestAnimationFrame(() => Flip.from(state, { duration: 0.22, ease: "power2.inOut", targets: root.current?.querySelectorAll(".m-reminder") }));
    };
    if (!rows?.[index] || prefersReducedMotion()) return void setReminders((list) => list.filter((_, i) => i !== index));
    gsap.to(rows[index], { autoAlpha: 0, x: 12, duration: 0.18, ease: "power2.in", onComplete: commit });
  };

  async function submit() {
    const found: Errors = {};
    if (!title.trim()) found.title = t("errTitle");
    if (mode === "weekly" && !weekdays.length) found.days = t("errDays");
    if (mode === "once" && !onDate) found.date = t("errDate");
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
        id: meeting?.id,
        body: {
          title: title.trim(),
          description: description.trim(),
          ...schedule,
          start_time: start,
          duration_minutes: duration,
          location: location.trim(),
          reminders,
          active: meeting?.active ?? true,
        },
      });
      setDone(true);
      toast(t(meeting ? "updated" : "created"));
      gsap.delayedCall(prefersReducedMotion() ? 0 : 0.35, close);
    } catch (error) {
      setApiError(errorMessage(error));
      requestAnimationFrame(() => !prefersReducedMotion() && gsap.from(".p-api-error", { autoAlpha: 0, y: -8, duration: 0.25 }));
    }
  }

  const reminderOptions = (current: number) =>
    REMINDERS.filter((m) => m === current || !reminders.includes(m)).map((m) => ({ value: String(m), label: reminderLabel(m) }));

  return (
    <div ref={root} className="fixed inset-0 z-50">
      <div className="p-scrim absolute inset-0 bg-[rgb(11_18_32/0.32)]" onClick={requestClose} aria-hidden />
      <form
        role="dialog"
        noValidate
        aria-modal="true"
        aria-labelledby="meeting-panel-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!save.isPending && !done) void submit();
        }}
        className="p-panel absolute inset-y-0 right-0 flex w-full max-w-[500px] flex-col border-l border-line bg-surface shadow-[-12px_0_40px_rgba(11,18,32,0.12)] sm:rounded-l-[18px]"
      >
        <header className="flex items-start gap-3 px-6 pt-6 pb-4">
          <h2 id="meeting-panel-title" className="p-title flex-1 text-[24px] font-bold tracking-[-0.01em] text-ink">
            {t(meeting ? "editTitle" : "planTitle")}
          </h2>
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

          <div className="p-field">
            <Label htmlFor="meeting-title" required>
              {t("fieldTitle")}
            </Label>
            <input
              id="meeting-title"
              value={title}
              maxLength={200}
              onChange={(e) => (setTitle(e.target.value), touch(), setErrors((er) => ({ ...er, title: undefined })))}
              aria-invalid={errors.title ? true : undefined}
              placeholder={t("titlePlaceholder")}
              className={inputClass(!!errors.title)}
            />
            <FieldError message={errors.title} />
          </div>

          <div className="p-field">
            <Label htmlFor="meeting-description">{t("description")}</Label>
            <textarea
              id="meeting-description"
              value={description}
              maxLength={4000}
              rows={2}
              onChange={(e) => (setDescription(e.target.value), touch())}
              placeholder={t("descriptionPlaceholder")}
              className="w-full resize-y rounded-input border border-line bg-surface px-3 py-2.5 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-ink-3 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]"
            />
          </div>

          <div className="p-field">
            <Label>{t("frequency")}</Label>
            <Segmented
              label={t("frequency")}
              value={mode}
              onChange={(v) => (setMode(v), touch(), setErrors({}))}
              className="grid grid-cols-2"
              items={[
                { value: "weekly", label: t("weekly"), icon: <Repeat className="size-4" aria-hidden /> },
                { value: "once", label: t("once"), icon: <CalendarDays className="size-4" aria-hidden /> },
              ]}
            />
          </div>

          {mode === "weekly" ? (
            <fieldset className="p-field m-when">
              <legend className="mb-1.5 text-[13.5px] font-semibold text-ink">{t("weekdays")}</legend>
              <div className="flex flex-wrap gap-2" aria-invalid={errors.days ? true : undefined} tabIndex={errors.days ? -1 : undefined}>
                {[1, 2, 3, 4, 5, 6, 7].map((d) => {
                  const on = weekdays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={on}
                      onClick={(e) => toggleDay(d, e.currentTarget)}
                      className={`m-day h-9 min-w-[52px] rounded-full border px-3 text-[14px] font-medium transition-colors duration-150 ${
                        on ? "border-brand bg-brand text-white" : "border-line bg-surface text-ink hover:border-(--c-bfdbfe) hover:bg-(--c-eff6ff)"
                      }`}
                    >
                      {weekdayName(d)}
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.days} />
            </fieldset>
          ) : (
            <div className="p-field m-when">
              <Label htmlFor="meeting-date" required>
                {t("date")}
              </Label>
              <div className="group relative">
                <CalendarDays className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2 group-focus-within:text-brand" aria-hidden />
                <input
                  id="meeting-date"
                  type="date"
                  min={today}
                  value={onDate}
                  onChange={(e) => (setOnDate(e.target.value), touch(), setErrors((er) => ({ ...er, date: undefined })))}
                  aria-invalid={errors.date ? true : undefined}
                  className={`${inputClass(!!errors.date)} pl-9`}
                />
              </div>
              <FieldError message={errors.date} />
            </div>
          )}

          <div className="p-field grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="meeting-start">{t("start")}</Label>
              <div className="group relative">
                <Clock3 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2 group-focus-within:text-brand" aria-hidden />
                <input id="meeting-start" type="time" required value={start} onChange={(e) => (setStart(e.target.value), touch())} className={`${inputClass(false)} pl-9`} />
              </div>
            </div>
            <div>
              <Label>{t("duration")}</Label>
              <SelectMenu
                label={t("duration")}
                icon={<Clock3 className="size-4 text-ink-2" aria-hidden />}
                value={String(duration)}
                options={DURATIONS.map((m) => ({ value: String(m), label: t("durationValue", { h: Math.floor(m / 60), m: m % 60 }).trim() }))}
                onChange={(v) => (setDuration(Number(v)), touch())}
              />
            </div>
          </div>

          <div className="p-field">
            <Label htmlFor="meeting-location">{t("location")}</Label>
            <div className="group relative">
              <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-2 group-focus-within:text-brand" aria-hidden />
              <input
                id="meeting-location"
                value={location}
                maxLength={500}
                onChange={(e) => (setLocation(e.target.value), touch())}
                placeholder={t("locationPlaceholder")}
                className={`${inputClass(false)} pl-9`}
              />
            </div>
          </div>

          <div className="p-field">
            <p className="mb-2 text-[15px] font-semibold text-ink">{t("remindersTitle")}</p>
            <ul className="space-y-2">
              {reminders.map((m, i) => (
                <li key={m} className="m-reminder flex items-center gap-2">
                  <span className="grid size-10 shrink-0 place-items-center rounded-input border border-line text-ink-2">
                    <Bell className="size-4" aria-hidden />
                  </span>
                  <SelectMenu
                    className="flex-1"
                    label={t("reminder")}
                    value={String(m)}
                    options={reminderOptions(m)}
                    onChange={(v) => (setReminders((list) => list.map((x, j) => (j === i ? Number(v) : x))), touch())}
                  />
                  <button type="button" onClick={() => removeReminder(i)} aria-label={t("removeReminder", { label: reminderLabel(m) })} className="rounded-button p-2 text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink">
                    <X className="size-4" aria-hidden />
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={addReminder}
                disabled={reminders.length >= MAX_REMINDERS}
                className="inline-flex h-9 items-center gap-1.5 rounded-button border border-line px-3 text-[14px] font-medium text-brand transition-[background-color,scale] duration-150 hover:bg-(--c-eff6ff) active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus className="size-4" aria-hidden />
                {t("addReminder")}
              </button>
              <span className="text-[13px] text-ink-2">{t("maxReminders", { n: MAX_REMINDERS })}</span>
            </div>
          </div>

          <p className="p-field flex items-start gap-2.5 rounded-input border border-(--c-bfdbfe) bg-(--c-eff6ff) p-3 text-[13.5px] text-(--c-1d4ed8)">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t("remindersHint", { tz: timezone })}
          </p>

          <p className="p-field flex items-start gap-2.5 rounded-input border border-line bg-surface-2 p-3 text-[14px] text-ink">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-ink-2" aria-hidden />
            <span>
              <b className="font-semibold">{t("nextDates")}</b> <span className="m-preview-dates inline-block">{preview.length ? preview.map(shortDay).join(", ") : t("noDates")}</span>
            </span>
          </p>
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
              !save.isPending && t(meeting ? "save" : "plan")
            )}
          </Button>
        </footer>
      </form>

      {confirming && <DiscardDialog onKeep={() => setConfirming(false)} onDiscard={() => (setConfirming(false), close())} />}
    </div>
  );
}
