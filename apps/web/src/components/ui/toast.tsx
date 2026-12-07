"use client";

import { Check, Info, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";

type Tone = "success" | "error" | "info";
type Toast = { id: number; tone: Tone; message: string };

const ToastContext = createContext<((message: string, tone?: Tone) => void) | null>(null);

/** `toast("Statut modifié.")` : retour d'action discret en bas à droite (succès, erreur, info). */
export function useToast() {
  const push = use(ToastContext);
  if (!push) throw new Error("useToast doit être utilisé dans ToastProvider");
  return push;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(0);
  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const push = useCallback((message: string, tone: Tone = "success") => {
    const id = ++next.current;
    setToasts((list) => [...list.slice(-2), { id, tone, message }]);
  }, []);
  return (
    <ToastContext value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[min(92vw,380px)] flex-col gap-2">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDone={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext>
  );
}

const ICONS = { success: Check, error: X, info: Info };
const TONES = {
  success: "bg-(--c-ecfdf5) text-success-text",
  error: "bg-(--c-fef3c7) text-warning-text", // jamais de rouge dominant : erreur en ambre discret
  info: "bg-(--c-eff6ff) text-brand",
};

function ToastItem({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  const t = useTranslations("common");
  const root = useRef<HTMLDivElement>(null);
  const Icon = ICONS[toast.tone];
  const close = useCallback(() => {
    gsap.to(root.current, { autoAlpha: 0, y: -6, duration: 0.18, ease: "power2.in", onComplete: onDone });
  }, [onDone]);
  useGSAP(
    () => {
      const reduce = prefersReducedMotion();
      const tl = gsap.timeline();
      tl.from(root.current, { autoAlpha: 0, y: reduce ? 0 : 12, duration: reduce ? 0.1 : 0.22 })
        .from(".icon", { scale: reduce ? 1 : 0.7, autoAlpha: 0, duration: 0.22, ease: "back.out(1.3)" }, 0.04)
        .from(".text", { x: reduce ? 0 : 5, autoAlpha: 0, duration: 0.18 }, 0.07);
      // Disparition après lecture (4 s), ou plus tôt au clic.
      gsap.delayedCall(4, () => close());
    },
    { scope: root },
  );
  return (
    <div
      ref={root}
      role={toast.tone === "error" ? "alert" : "status"}
      className="pointer-events-auto flex items-start gap-3 rounded-card border border-line bg-surface p-3 pr-2 shadow-[0_10px_30px_-10px_rgb(15_23_42/0.25)]"
    >
      <span className={`icon mt-0.5 grid size-6 shrink-0 place-items-center rounded-full ${TONES[toast.tone]}`}>
        <Icon className="size-3.5" aria-hidden />
      </span>
      <p className="text flex-1 pt-0.5 text-[14px] text-ink">{toast.message}</p>
      <button type="button" onClick={close} className="rounded-md p-1 text-ink-3 hover:bg-surface-2 hover:text-ink" aria-label={t("close")}>
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}
