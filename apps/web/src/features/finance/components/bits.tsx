"use client";

import { BarChart3, ListOrdered, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import { createPortal } from "react-dom";
import { useWorkspace } from "@/components/layout/workspace";
import { gsap, prefersReducedMotion, useGSAP } from "@/components/motion/gsap";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/features/accountability/queries";
import { intlLocale } from "@/i18n/client-locale";
import { Link, usePathname } from "@/i18n/navigation";
import type { EventKind } from "../queries";

/** « 5 000 FCFA » : montant formaté selon la langue. */
export function useMoney() {
  const tc = useTranslations("common");
  return (n: number) => tc("money", { amount: formatAmount(n) });
}

/** « novembre 2026 » à partir de « 2026-11 ». */
export function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(intlLocale(), { month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, 1));
}

/** Synthèse | Journal : deux vues du même module. */
export function FinanceTabs() {
  const t = useTranslations("finance.tabs");
  const { slug } = useWorkspace();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const tabs = [
    { href: `/${slug}/finance`, label: t("summary"), icon: BarChart3 },
    { href: `/${slug}/finance/journal`, label: t("journal"), icon: ListOrdered },
  ];
  const active = pathname.endsWith("/journal") ? tabs[1].href : tabs[0].href;
  useGSAP(() => {
    if (!prefersReducedMotion()) gsap.from(".ft-bar", { scaleX: 0, duration: 0.35, ease: "power3.out", delay: 0.1 });
  }, { scope: root });
  return (
    <div ref={root} role="tablist" aria-label={t("label")} className="mb-6 flex gap-6 overflow-x-auto border-b border-line">
      {tabs.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          role="tab"
          aria-selected={href === active}
          className={`relative flex shrink-0 items-center gap-2 px-1 pb-2.5 text-[15px] transition-colors duration-200 ${href === active ? "font-semibold text-brand" : "text-ink-2 hover:text-ink"}`}
        >
          <Icon className="size-4" aria-hidden />
          {label}
          {href === active && <span className="ft-bar absolute inset-x-0 bottom-0 h-[3px] origin-left rounded-full bg-brand" aria-hidden />}
        </Link>
      ))}
    </div>
  );
}

const KIND_STYLES: Record<EventKind, string> = {
  fine_due: "bg-(--c-eef2f7) text-(--c-334155)",
  recovery: "bg-(--c-ecfdf5) text-(--c-047857)",
  correction: "bg-surface-2 text-ink-2",
  cancellation: "bg-surface-2 text-ink-3",
};

export function KindBadge({ kind }: { kind: EventKind }) {
  const t = useTranslations("labels.financialEvent");
  return <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px] font-semibold whitespace-nowrap ${KIND_STYLES[kind]}`}>{t(kind)}</span>;
}

/** Module désactivé : explication et, pour l'Admin, le chemin vers l'activation. */
export function FinanceDisabled() {
  const t = useTranslations("finance.disabled");
  const { slug, isAdmin } = useWorkspace();
  return (
    <div className="rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-(--c-eff6ff) text-brand">
        <Lock className="size-6" aria-hidden />
      </span>
      <p className="mt-3 text-[16px] font-semibold text-ink">{t("title")}</p>
      <p className="mx-auto mt-1 max-w-md text-[14px] text-ink-2">{t(isAdmin ? "adminDetail" : "detail")}</p>
      {isAdmin && (
        <Link href={`/${slug}/settings/finance`} className="mt-4 inline-flex h-10 items-center rounded-button bg-brand px-4 text-[14.5px] font-medium text-white hover:bg-(--c-1d4fd8)">
          {t("enable")}
        </Link>
      )}
    </div>
  );
}

/** Confirmation d'une action irréversible (clôture, activation). */
export function ConfirmDialog({
  title,
  body,
  confirm,
  onConfirm,
  onCancel,
  loading,
  children,
}: {
  title: string;
  body: string;
  confirm: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  children?: React.ReactNode;
}) {
  const tc = useTranslations("common");
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.delayedCall(0.05, () => root.current?.querySelector<HTMLButtonElement>(".c-cancel")?.focus());
      if (prefersReducedMotion()) return;
      gsap.from(".c-scrim", { autoAlpha: 0, duration: 0.2 });
      gsap.from(".c-box", { autoAlpha: 0, y: 8, scale: 0.98, duration: 0.25, ease: "power2.out" });
    },
    { scope: root },
  );
  // Portail : un ancêtre animé (transform GSAP) piégerait le « fixed » dans sa carte.
  return createPortal(
    <div ref={root} className="fixed inset-0 z-[56] grid place-items-center p-4" onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), onCancel())}>
      <div className="c-scrim absolute inset-0 bg-[rgb(11_18_32/0.3)]" onClick={onCancel} aria-hidden />
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-body" className="c-box relative w-full max-w-[440px] rounded-card border border-line bg-surface p-5 shadow-xl">
        <h2 id="confirm-title" className="text-[17px] font-semibold text-ink">
          {title}
        </h2>
        <p id="confirm-body" className="mt-1.5 text-[14px] text-ink-2">
          {body}
        </p>
        {children}
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" className="c-cancel" onClick={onCancel}>
            {tc("cancel")}
          </Button>
          <Button onClick={onConfirm} loading={loading}>
            {confirm}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
