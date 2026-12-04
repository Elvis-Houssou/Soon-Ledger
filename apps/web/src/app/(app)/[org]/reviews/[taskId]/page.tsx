import type { Metadata } from "next";
import { TaskReview } from "@/features/reviews/components/task-review";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

export const metadata: Metadata = { title: "Revue d'une tâche" };

export default async function ReviewPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  return <TaskReview taskId={taskId} />;
}
