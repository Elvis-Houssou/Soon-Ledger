import type { Metadata } from "next";
import { TaskDetail } from "@/features/tasks/components/task-detail";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

export const metadata: Metadata = { title: "Tâche" };

export default async function TaskPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  return <TaskDetail taskId={taskId} />;
}
