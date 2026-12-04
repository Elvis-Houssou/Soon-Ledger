import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { TaskReview } from "@/features/reviews/components/task-review";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("review") };
}

export default async function ReviewPage({ params }: { params: Promise<{ taskId: string }> }) {
  const { taskId } = await params;
  return <TaskReview taskId={taskId} />;
}
