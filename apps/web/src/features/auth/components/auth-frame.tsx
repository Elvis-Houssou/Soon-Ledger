import type { ReactNode } from "react";
import { LedgerScene } from "@/components/motion/ledger-scene";

/** Mise en page des écrans d'accès : le formulaire à gauche, le registre animé à droite (grand écran). */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <main className="flex flex-col px-6 py-8 sm:px-12">
        {/* eslint-disable-next-line @next/next/no-img-element -- PNG du kit, déjà dimensionné */}
        <img src="/logo.png" alt="SOON LEDGER" width={1427} height={364} className="h-8 w-auto self-start lg:hidden" />
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">{children}</div>
      </main>
      <aside className="relative hidden bg-navy lg:block">
        <div className="sticky top-0 h-dvh">
          <LedgerScene />
        </div>
      </aside>
    </div>
  );
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div data-reveal className="gsap-hidden mb-7">
      <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-ink">{title}</h1>
      {subtitle && <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{subtitle}</p>}
    </div>
  );
}
