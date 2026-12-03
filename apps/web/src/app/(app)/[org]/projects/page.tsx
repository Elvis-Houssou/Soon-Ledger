import type { Metadata } from "next";
import { ProjectsPage } from "@/features/projects/components/projects-page";

// Espace connecté rendu dans le navigateur (cookies réservés à /api, ADR 003 et 004).
export const instant = false;

export const metadata: Metadata = { title: "Projets" };

export default function Projects() {
  return <ProjectsPage />;
}
