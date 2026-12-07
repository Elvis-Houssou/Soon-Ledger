"use client";

import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { useLogout } from "@/features/auth/queries";
import { RecoveryCodes, TwoFactorCard } from "./two-factor";

/**
 * Admin sans double vérification : l'API refuse tout (MFA_SETUP_REQUIRED) tant qu'elle n'est pas activée.
 * L'espace est remplacé par la configuration, puis par les codes de secours à noter.
 */
export function TwoFactorGate({ codes, onCodes, onDone }: { codes: string[] | null; onCodes: (codes: string[]) => void; onDone: () => void }) {
  const t = useTranslations("security.gate");
  const logout = useLogout();
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (!prefersReducedMotion()) gsap.from(".gate-head > *", { autoAlpha: 0, y: 10, duration: 0.3, stagger: 0.05, ease: "power3.out" });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="min-h-dvh bg-bg px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-[1040px]">
        <div className="gate-head mb-7 flex flex-wrap items-start justify-between gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- PNG du kit, déjà dimensionné */}
          <img src="/logo.png" alt="SOON LEDGER" width={1427} height={364} className="h-8 w-auto" />
          <button type="button" onClick={() => logout.mutate(false)} className="inline-flex items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink">
            <LogOut className="size-4" aria-hidden />
            {t("logout")}
          </button>
        </div>
        <div className="gate-head mb-6">
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{codes ? t("codesTitle") : t("title")}</h1>
          <p className="mt-1 max-w-2xl text-[15px] text-ink-2">{codes ? t("codesText") : t("text")}</p>
        </div>
        {codes ? <RecoveryCodes codes={codes} onDone={onDone} /> : <TwoFactorCard onCodes={onCodes} />}
      </div>
    </div>
  );
}
