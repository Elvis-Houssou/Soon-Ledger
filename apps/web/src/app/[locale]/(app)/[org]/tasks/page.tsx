import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { TasksPage } from "@/features/tasks/components/tasks-page";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

// Titre dans la langue de l'URL (segment racine [locale], lu par next-intl).
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("titles"))("tasks") };
}

export default function Tasks() {
  // useSearchParams (vue Liste / Kanban dans l'URL) demande une frontière Suspense.
  return (
    <Suspense>
      <TasksPage />
    </Suspense>
  );
}
