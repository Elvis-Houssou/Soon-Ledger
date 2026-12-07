"use client";

import { ArrowLeft, Clock, KeyRound, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ApiError, errorMessage } from "@/lib/api";
import { CodeInput } from "@/features/security/components/code-input";
import { verifyLoginCode } from "@/features/security/queries";
import { useEnterApp } from "../queries";
import { useShake } from "./use-shake";

/** Écran 29 : deuxième étape de la connexion, code de l'application ou code de secours. */
export function MfaStep({ onBack }: { onBack: (error?: string) => void }) {
  const t = useTranslations("auth.mfa");
  const enterApp = useEnterApp();
  const [recovery, setRecovery] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const { ref, shake } = useShake<HTMLFormElement>();
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap
        .timeline({ defaults: { ease: "power2.out" } })
        .from(".mfa-badge", { autoAlpha: 0, scale: 0.8, duration: 0.3, ease: "back.out(1.15)" })
        .from(".mfa-in", { autoAlpha: 0, y: 10, duration: 0.25, stagger: 0.04 }, 0.06);
    },
    { scope: root, dependencies: [recovery] },
  );

  async function verify(value = code) {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await verifyLoginCode(value);
      await enterApp();
    } catch (e) {
      // Ticket expiré (5 min) : retour au mot de passe.
      if (e instanceof ApiError && e.code === "MFA_TICKET_INVALID") return onBack(errorMessage(e));
      setError(errorMessage(e));
      setCode("");
      shake();
      setPending(false);
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if ((recovery ? code.replace(/[^a-z0-9]/gi, "").length >= 10 : code.length === 6)) void verify();
    else shake();
  };
  const toggle = () => {
    setRecovery((r) => !r);
    setCode("");
    setError(null);
  };

  return (
    <div ref={root}>
      <form ref={ref} onSubmit={submit} noValidate className="rounded-card border border-line bg-surface p-6 text-center shadow-[0_12px_32px_-16px_rgb(15_23_42/0.18)] sm:p-8">
        <span className="mfa-badge mx-auto flex size-16 items-center justify-center rounded-full bg-(--c-eff6ff) text-brand">
          {recovery ? <KeyRound className="size-7" aria-hidden /> : <ShieldCheck className="size-8" aria-hidden />}
        </span>
        <h1 className="mfa-in mt-5 text-[24px] leading-tight font-semibold tracking-[-0.02em] text-ink">{t(recovery ? "recoveryTitle" : "title")}</h1>
        <p className="mfa-in mt-2 text-[14.5px] text-ink-2">{t(recovery ? "recoveryText" : "text")}</p>
        <div className="mfa-in mt-6 text-left">
          {error && (
            <div className="mb-4">
              <Alert>{error}</Alert>
            </div>
          )}
          {recovery ? (
            <input
              value={code}
              onChange={(e) => setCode(e.target.value.toLowerCase().slice(0, 11))}
              aria-label={t("recoveryLabel")}
              placeholder="xxxxx-xxxxx"
              autoComplete="off"
              autoFocus
              className="h-12 w-full rounded-input border border-line bg-surface text-center font-mono text-[18px] tracking-[0.12em] text-ink outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgb(37_99_235/0.12)]"
            />
          ) : (
            <CodeInput value={code} onChange={setCode} onComplete={(c) => void verify(c)} invalid={!!error} autoFocus disabled={pending} />
          )}
        </div>
        <Button type="submit" loading={pending} className="mfa-in mt-5 w-full">
          {t("verify")}
        </Button>
        <button type="button" onClick={toggle} className="mfa-in mt-4 text-[14px] font-medium text-brand hover:underline">
          {t(recovery ? "useApp" : "useRecovery")}
        </button>
        <div className="mfa-in mt-5 border-t border-line pt-4">
          <button type="button" onClick={() => onBack()} className="inline-flex items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden />
            {t("back")}
          </button>
        </div>
      </form>
      {!recovery && (
        <p className="mfa-in mt-4 flex items-center justify-center gap-1.5 text-[13px] text-ink-2">
          <Clock className="size-4" aria-hidden />
          {t("hint")}
        </p>
      )}
    </div>
  );
}
