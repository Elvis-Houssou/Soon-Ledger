"use client";

import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";

type Ask = { title: string; label: string; cta: string; side?: boolean };
type Pending = Ask & { resolve: (reason: string | null) => void };

/**
 * Motif obligatoire (blocage, correction, annulation) : `const reason = await ask(...)`.
 * Renvoie null si la personne renonce.
 */
export function useReasonPrompt() {
  const [pending, setPending] = useState<Pending | null>(null);
  const ask = (a: Ask) => new Promise<string | null>((resolve) => setPending({ ...a, resolve }));
  const dialog = pending && (
    <ReasonDialog
      key={pending.title}
      {...pending}
      onDone={(reason) => {
        pending.resolve(reason);
        setPending(null);
      }}
    />
  );
  return { ask, dialog };
}

function ReasonDialog({ title, label, cta, side = false, onDone }: Ask & { onDone: (reason: string | null) => void }) {
  const t = useTranslations("tasks");
  const tc = useTranslations("common");
  const root = useRef<HTMLDivElement>(null);
  const [reason, setReason] = useState("");
  const tooShort = reason.trim().length < 3;

  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      gsap.from(".scrim", { autoAlpha: 0, duration: reduce ? 0.1 : 0.22 });
      if (side) {
        // Panneau latéral (signalement d'un blocage) : x 100 % → 0, puis titre, champ et boutons.
        gsap.from(".dialog", { xPercent: reduce ? 0 : 100, autoAlpha: reduce ? 0 : 1, duration: reduce ? 0.12 : 0.35, ease: "power3.out" });
        if (!reduce) gsap.from(".dialog > *", { y: 8, autoAlpha: 0, duration: 0.25, stagger: 0.045, delay: 0.1 });
      } else {
        gsap.from(".dialog", { autoAlpha: 0, y: reduce ? 0 : 14, scale: reduce ? 1 : 0.97, duration: reduce ? 0.1 : 0.28 });
      }
      // Focus une fois le champ visible (autoAlpha le masque pendant l'entrée).
      gsap.delayedCall(side && !reduce ? 0.4 : 0.05, () => root.current?.querySelector("textarea")?.focus());
    },
    { scope: root },
  );
  const close = ((value: string | null) => {
    if (side) gsap.to(".dialog", { xPercent: 100, duration: 0.25, ease: "power2.in" });
    else gsap.to(".dialog", { autoAlpha: 0, y: 8, scale: 0.98, duration: 0.16, ease: "power2.in" });
    gsap.to(".scrim", { autoAlpha: 0, duration: side ? 0.22 : 0.16, onComplete: () => onDone(value) });
  });

  return (
    <div ref={root} className={`fixed inset-0 z-[55] ${side ? "flex justify-end" : "grid place-items-center p-4"}`} onKeyDown={(e) => e.key === "Escape" && close(null)}>
      <div className={`scrim absolute inset-0 ${side ? "bg-[rgb(11_18_32/0.35)]" : "bg-[rgb(11_18_32/0.45)] backdrop-blur-[2px]"}`} onClick={() => close(null)} aria-hidden />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="reason-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!tooShort) close(reason.trim());
        }}
        className={`dialog relative w-full bg-surface shadow-[0_24px_60px_-20px_rgb(15_23_42/0.45)] ${
          side ? "h-full max-w-[440px] border-l border-line p-6" : "max-w-[460px] rounded-card border border-line p-5"
        }`}
      >
        <h2 id="reason-title" className="text-[18px] font-semibold text-ink">
          {title}
        </h2>
        <label className="mt-4 block text-[13.5px] font-medium text-ink" htmlFor="reason">
          {label}
        </label>
        <textarea
          id="reason"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={4}
          maxLength={2000}
          className="mt-1.5 w-full resize-none rounded-input border border-line bg-surface px-3 py-2 text-[14.5px] text-ink outline-none transition-[border-color,box-shadow] duration-200 focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.15)]"
        />
        <p className="mt-1 text-[12.5px] text-ink-2">{t("reasonHistory")}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="secondary" onClick={() => close(null)}>
            {tc("back")}
          </Button>
          <Button type="submit" disabled={tooShort}>
            {cta}
          </Button>
        </div>
      </form>
    </div>
  );
}
