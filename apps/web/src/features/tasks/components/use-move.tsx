"use client";

import { useToast } from "@/components/ui/toast";
import { errorMessage } from "@/lib/api";
import { NEEDS_REASON, STATUS_LABELS, useMoveTask, type Task, type TaskStatus } from "../queries";
import { useReasonPrompt } from "./reason-dialog";

/** Changer le statut d'une tâche : motif demandé si besoin, retour visuel, retour arrière si refus. */
export function useMove(orgId: string) {
  const mutation = useMoveTask(orgId);
  const toast = useToast();
  const { ask, dialog } = useReasonPrompt();

  async function move(task: Task, status: TaskStatus, { quiet = false, side = false } = {}): Promise<boolean> {
    if (task.status === status) return true;
    const prompt = NEEDS_REASON[status];
    const reason = prompt ? await ask({ ...prompt, side }) : undefined;
    if (reason === null) return false;
    try {
      await mutation.mutateAsync({ task, status, reason });
      if (!quiet) toast(status === "blocked" ? "Blocage signalé." : `Statut modifié : ${STATUS_LABELS[status]}.`);
      return true;
    } catch (error) {
      if (!quiet) toast(errorMessage(error), "error");
      return false;
    }
  }

  return { move, dialog, pending: mutation.isPending };
}
