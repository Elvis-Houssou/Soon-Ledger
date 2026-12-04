"use client";

import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { initials } from "@/components/layout/user-menu";
import { Paperclip } from "lucide-react";
import { useMembers } from "@/features/organizations/queries";
import { useProofSummary } from "@/features/proofs/queries";
import { formatDay, type Priority, type Task, type TaskStatus } from "../queries";

/** Nom affiché d'un membre à partir de son identifiant (liste des membres déjà en cache). */
export function usePeople(orgId: string) {
  const members = useMembers(orgId);
  const former = useTranslations("common")("formerMember");
  return useMemo(() => {
    const names = new Map((members.data ?? []).map((m) => [m.user_id, m.full_name]));
    return {
      members: (members.data ?? []).filter((m) => m.status === "active"),
      name: (id: string | null | undefined) => (id ? (names.get(id) ?? former) : "—"),
    };
  }, [members.data, former]);
}

const AVATAR_TINTS = ["#DBEAFE", "#E0E7FF", "#CFFAFE", "#DCFCE7", "#FEF3C7", "#F3E8FF", "#E2E8F0"];
const AVATAR_INKS = ["#1D4ED8", "#4338CA", "#0E7490", "#047857", "#B45309", "#7E22CE", "#334155"];

export function Avatar({ name, size = 28, className = "" }: { name: string; size?: number; className?: string }) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  const i = hash % AVATAR_TINTS.length;
  return (
    <span
      aria-hidden
      className={`avatar inline-grid shrink-0 place-items-center rounded-full font-semibold transition-transform duration-150 ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38, background: AVATAR_TINTS[i], color: AVATAR_INKS[i] }}
    >
      {initials(name)}
    </span>
  );
}

export function Person({ name, size = 26 }: { name: string; size?: number }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <Avatar name={name} size={size} />
      <span className="truncate text-[13.5px] text-ink">{name}</span>
    </span>
  );
}

export const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: "bg-[#F1F5F9] text-[#475569]",
  in_progress: "bg-[#DBEAFE] text-[#1D4ED8]",
  blocked: "bg-[#FEF3C7] text-warning-text",
  submitted: "bg-[#EDE9FE] text-[#6D28D9]",
  changes_requested: "bg-[#FFEDD5] text-[#C2410C]",
  validated: "bg-[#DCFCE7] text-success-text",
  cancelled: "bg-[#F1F5F9] text-ink-3 line-through",
};

export function StatusBadge({ status, className = "" }: { status: TaskStatus; className?: string }) {
  const tl = useTranslations("labels");
  return (
    <span className={`badge inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px] font-medium whitespace-nowrap ${STATUS_STYLES[status]} ${className}`}>
      {tl(`status.${status}`)}
    </span>
  );
}

// Charte : « Haute » en ambre (#B45309 en texte), jamais en rouge.
export const PRIORITY_STYLES: Record<Priority, string> = {
  high: "bg-[#FEF3C7] text-warning-text",
  normal: "bg-[#DBEAFE] text-[#1D4ED8]",
  low: "bg-[#DCFCE7] text-success-text",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const tl = useTranslations("labels");
  return (
    <span className={`badge inline-flex h-6 items-center rounded-full px-2.5 text-[12.5px] font-medium ${PRIORITY_STYLES[priority]}`}>
      {tl(`priority.${priority}`)}
    </span>
  );
}

export function DueDate({ task }: { task: Task }) {
  return task.is_overdue ? (
    <span className="inline-flex h-6 items-center rounded-md bg-[#FEF3C7] px-2 text-[13px] font-medium whitespace-nowrap text-[#92400E]">
      {formatDay(task.due_date)}
    </span>
  ) : (
    <span className="text-[13.5px] whitespace-nowrap text-ink">{formatDay(task.due_date)}</span>
  );
}

export function OverdueBadge() {
  const t = useTranslations("tasks");
  return (
    <span className="badge inline-flex h-6 items-center rounded-md bg-[#FEF3C7] px-2 text-[12.5px] font-medium text-[#92400E]">
      {t("overdue")}
    </span>
  );
}

/** « 2/3 » preuves exigées remplies ; « — » si aucune preuve n'est demandée. */
export function ProofCount({ orgId, taskId }: { orgId: string; taskId: string }) {
  const t = useTranslations("tasks");
  const row = useProofSummary(orgId).data?.get(taskId);
  const complete = !!row?.total && row.done === row.total;
  return (
    <span className={`flex items-center gap-1.5 ${complete ? "text-success" : ""}`} title={row?.total ? t("proofsDone", { done: row.done, total: row.total }) : t("noProofs")}>
      <Paperclip className="size-4 transition-transform duration-150 group-hover:-rotate-8" aria-hidden />
      {row?.total ? `${row.done}/${row.total}` : "—"}
    </span>
  );
}
