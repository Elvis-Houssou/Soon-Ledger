"use client";

import { Clock3 } from "lucide-react";
import { useTranslations } from "next-intl";
import { formatAmount, hoursLeft, type BreachStatus, type Outcome, type Severity } from "../queries";

// Charte : ton factuel, jamais de rouge ; l'attente en bleu, l'examen en ambre, la clôture en vert ou gris.
const STATUS_STYLES: Record<BreachStatus, string> = {
  awaiting_justification: "bg-[#DBEAFE] text-[#1D4ED8]",
  under_review: "bg-[#FEF3C7] text-warning-text",
  decided: "bg-[#DCFCE7] text-success-text",
  dismissed: "bg-[#F1F5F9] text-[#475569]",
};

export function BreachStatusBadge({ status, className = "" }: { status: BreachStatus; className?: string }) {
  const tl = useTranslations("labels");
  return (
    <span className={`badge inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px] font-medium whitespace-nowrap ${STATUS_STYLES[status]} ${className}`}>
      {tl(`breachStatus.${status}`)}
    </span>
  );
}

// Gravité : gris, ambre clair, ambre foncé (maquette 19).
const SEVERITY_STYLES: Record<Severity, string> = {
  minor: "bg-[#F1F5F9] text-[#475569]",
  moderate: "bg-[#FEF3C7] text-[#92400E]",
  major: "bg-[#FDE68A] text-[#78350F]",
};

export function SeverityBadge({ severity, className = "" }: { severity: Severity; className?: string }) {
  const tl = useTranslations("labels");
  return (
    <span className={`badge inline-flex h-6 items-center rounded-md px-2 text-[12.5px] font-medium whitespace-nowrap ${SEVERITY_STYLES[severity]} ${className}`}>
      {tl(`severity.${severity}`)}
    </span>
  );
}

export function OutcomeLabel({ outcome }: { outcome: Outcome }) {
  return useTranslations("labels")(`breachOutcome.${outcome}`);
}

export function Money({ amount }: { amount: number }) {
  const tc = useTranslations("common");
  return <span className="whitespace-nowrap tabular-nums">{tc("money", { amount: formatAmount(amount) })}</span>;
}

/** Échéance de justification : « reste 18 h » (ambre sous 24 h), « Délai passé » en gris. */
export function JustificationDue({ due, status }: { due: string; status: BreachStatus }) {
  const ta = useTranslations("accountability");
  if (status !== "awaiting_justification") return <span className="text-ink-3">—</span>;
  const h = hoursLeft(due);
  if (h <= 0)
    return <span className="badge inline-flex h-6 items-center rounded-md bg-surface-2 px-2 text-[12.5px] font-medium whitespace-nowrap text-ink-2">{ta("duePassed")}</span>;
  const soon = h < 24;
  return (
    <span
      className={`badge inline-flex h-6 items-center gap-1 rounded-md px-2 text-[12.5px] font-medium whitespace-nowrap ${soon ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#EFF6FF] text-[#1D4ED8]"}`}
    >
      <Clock3 className="size-3.5" aria-hidden />
      {h < 48 ? ta("hoursLeft", { n: Math.max(1, Math.floor(h)) }) : ta("daysLeft", { n: Math.floor(h / 24) })}
    </span>
  );
}
